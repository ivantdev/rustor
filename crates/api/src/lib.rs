pub mod static_files;

use std::error::Error;
use std::path::PathBuf;
use std::sync::Arc;

use axum::body::to_bytes;
use axum::extract::{Request as HttpRequest, State};
use axum::http::{header, HeaderValue, StatusCode};
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use rustor_contracts::api::{
    AnalyzeRequest, AnalyzeResponse, ApiError, ErrorCode, ErrorResponse, HealthResponse,
};
use rustor_contracts::limits;
use rustor_contracts::source::{source_sha256, stdin_sha256};
use rustor_contracts::{ContractError, CONTRACT_VERSION};
use rustor_runner_protocol::{
    receive, send, unix_millis, Reply, Request, Versions, WorkerResult, CONTROL_BYTES, REPLY_BYTES,
    REQUEST_BYTES,
};
use tokio::net::UnixStream;
use tokio::time::{timeout, timeout_at, Instant};
use uuid::Uuid;

pub fn router(socket: PathBuf) -> Router {
    Router::new()
        .route("/api/v1/analyze", post(analyze))
        .route("/api/v1/health", get(health))
        .with_state(Arc::new(socket))
}

async fn analyze(State(socket): State<Arc<PathBuf>>, request: HttpRequest) -> Response {
    let request_id = Uuid::new_v4().to_string();
    let started = Instant::now();
    let deadline = started + limits::REQUEST_TIME;
    let deadline_unix_ms = unix_millis() + limits::REQUEST_TIME.as_millis() as u64;
    let result = timeout_at(
        deadline,
        analyze_request(&socket, request, deadline_unix_ms, &request_id),
    )
    .await;
    let (phase, reply) = match result {
        Ok(Ok(response @ AnalyzeResponse::Trace { .. })) => ("trace", public_response(response)),
        Ok(Ok(response @ AnalyzeResponse::Diagnostics { stage, .. })) => {
            let phase = match stage {
                rustor_contracts::api::AnalysisStage::Syntax => "syntax",
                rustor_contracts::api::AnalysisStage::Support => "support",
                rustor_contracts::api::AnalysisStage::Compile => "compile",
                rustor_contracts::api::AnalysisStage::Model => "model",
            };
            (phase, public_response(response))
        }
        Ok(Err(code)) => ("error", error(code, &request_id)),
        Err(_) => ("timeout", error(ErrorCode::AnalysisTimeout, &request_id)),
    };
    eprintln!(
        "component=api request_id={request_id} phase={phase} status={} duration_ms={}",
        reply.status().as_u16(),
        started.elapsed().as_millis()
    );
    no_store(reply)
}

async fn analyze_request(
    socket: &PathBuf,
    request: HttpRequest,
    deadline_unix_ms: u64,
    request_id: &str,
) -> Result<AnalyzeResponse, ErrorCode> {
    let (parts, body) = request.into_parts();
    let body = to_bytes(body, limits::HTTP_BODY_BYTES)
        .await
        .map_err(|error| {
            if error
                .source()
                .is_some_and(|cause| cause.is::<http_body_util::LengthLimitError>())
            {
                ErrorCode::InputTooLarge
            } else {
                ErrorCode::InvalidRequest
            }
        })?;
    let json = parts
        .headers
        .get(header::CONTENT_TYPE)
        .and_then(|value| value.to_str().ok())
        .and_then(|value| value.split(';').next())
        .is_some_and(|value| value.trim().eq_ignore_ascii_case("application/json"));
    if !json {
        return Err(ErrorCode::InvalidRequest);
    }
    let request: AnalyzeRequest =
        serde_json::from_slice(&body).map_err(|_| ErrorCode::InvalidRequest)?;
    request.validate().map_err(|error| match error {
        ContractError::Limit(_) => ErrorCode::InputTooLarge,
        ContractError::Invalid(_) => ErrorCode::InvalidRequest,
    })?;
    let mut runner = UnixStream::connect(socket)
        .await
        .map_err(|_| ErrorCode::RunnerUnavailable)?;
    // Dropping this future closes the full-duplex stream. EOF cancels its job in the runner.
    send(
        &mut runner,
        &Request::Analyze {
            request: request.clone(),
            deadline_unix_ms,
        },
        REQUEST_BYTES,
    )
    .await
    .map_err(|_| ErrorCode::RunnerUnavailable)?;
    match receive(&mut runner, CONTROL_BYTES)
        .await
        .map_err(|_| ErrorCode::RunnerUnavailable)?
    {
        Reply::Admitted { .. } => {}
        Reply::Failed { code } => return Err(code),
        _ => return Err(ErrorCode::InternalError),
    }
    let result = match receive(&mut runner, REPLY_BYTES)
        .await
        .map_err(|_| ErrorCode::RunnerUnavailable)?
    {
        Reply::Analyzed { result } => result,
        Reply::Failed { code } => return Err(code),
        _ => return Err(ErrorCode::InternalError),
    };
    if !result.valid_for(&request) {
        return Err(ErrorCode::InternalError);
    }
    let contract_version = request.contract_version;
    let request_id = request_id.to_owned();
    let client_revision = request.client_revision;
    let source_sha256 = source_sha256(&request.source);
    let stdin_sha256 = stdin_sha256(&request.stdin);
    match result {
        WorkerResult::Trace { trace } => Ok(AnalyzeResponse::Trace {
            contract_version,
            request_id,
            client_revision,
            source_sha256,
            stdin_sha256,
            trace,
        }),
        WorkerResult::Diagnostics { stage, diagnostics } => Ok(AnalyzeResponse::Diagnostics {
            contract_version,
            request_id,
            client_revision,
            source_sha256,
            stdin_sha256,
            stage,
            diagnostics,
        }),
        WorkerResult::Failed { failure } => Err(failure.public_code()),
    }
}

fn public_response(response: AnalyzeResponse) -> Response {
    let Ok(mut value) = serde_json::to_value(response) else {
        return error(ErrorCode::InternalError, "serialization");
    };
    if value["contractVersion"] == "0.1" {
        if let Some(object) = value.as_object_mut() {
            object.remove("stdinSha256");
        }
        if let Some(trace) = value
            .get_mut("trace")
            .and_then(serde_json::Value::as_object_mut)
        {
            trace.insert("contractVersion".into(), serde_json::json!("0.1"));
            trace.remove("stdin");
            trace.remove("stdinSha256");
        }
    }
    Json(value).into_response()
}

async fn health(State(socket): State<Arc<PathBuf>>) -> Response {
    let status = timeout(limits::QUEUE_WAIT, runner_health(&socket))
        .await
        .ok()
        .flatten();
    let runner_available = status.is_some();
    let profile = status.flatten().filter(Versions::valid);
    let execution_ready = profile.is_some();
    let status = if execution_ready {
        StatusCode::OK
    } else {
        StatusCode::SERVICE_UNAVAILABLE
    };
    let response = HealthResponse {
        service_version: env!("CARGO_PKG_VERSION").into(),
        contract_version: CONTRACT_VERSION,
        grammar_revision: profile
            .as_ref()
            .map(|versions| versions.grammar_revision.clone()),
        backend_parser_revision: profile
            .as_ref()
            .map(|versions| versions.backend_parser_revision.clone()),
        model_version: profile
            .as_ref()
            .map(|versions| versions.model_version.clone()),
        compiler_version: profile.map(|versions| versions.compiler_version),
        runner_available,
        execution_ready,
        execution_mode: rustor_contracts::api::ExecutionMode::SupervisedProcesses,
    };
    no_store((status, Json(response)).into_response())
}

async fn runner_health(socket: &PathBuf) -> Option<Option<Versions>> {
    let mut stream = UnixStream::connect(socket).await.ok()?;
    send(&mut stream, &Request::Health, CONTROL_BYTES)
        .await
        .ok()?;
    match receive(&mut stream, CONTROL_BYTES).await.ok()? {
        Reply::Health { profile } => Some(profile),
        _ => None,
    }
}

fn no_store(mut response: Response) -> Response {
    response
        .headers_mut()
        .insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    response
}

fn error(code: ErrorCode, request_id: &str) -> Response {
    let (status, message) = match code {
        ErrorCode::InvalidRequest => (
            StatusCode::BAD_REQUEST,
            "La petición de análisis no cumple el contrato.",
        ),
        ErrorCode::InputTooLarge => (
            StatusCode::PAYLOAD_TOO_LARGE,
            "El cuerpo o la fuente supera el tamaño permitido.",
        ),
        ErrorCode::AnalysisLimitExceeded => (
            StatusCode::UNPROCESSABLE_ENTITY,
            "El análisis alcanzó un límite de recursos.",
        ),
        ErrorCode::Busy => (
            StatusCode::TOO_MANY_REQUESTS,
            "El servicio de análisis está ocupado.",
        ),
        ErrorCode::RunnerUnavailable => (
            StatusCode::SERVICE_UNAVAILABLE,
            "El servicio de análisis no está disponible.",
        ),
        ErrorCode::AnalysisTimeout => (
            StatusCode::GATEWAY_TIMEOUT,
            "El análisis agotó el tiempo disponible.",
        ),
        ErrorCode::InternalError => (
            StatusCode::INTERNAL_SERVER_ERROR,
            "El servicio no pudo completar el análisis.",
        ),
    };
    let payload = ErrorResponse {
        error: ApiError {
            code,
            message: message.into(),
            request_id: request_id.into(),
        },
    };
    let mut response = (status, Json(payload)).into_response();
    if code == ErrorCode::Busy {
        response.headers_mut().insert(
            header::RETRY_AFTER,
            HeaderValue::from_str(&limits::QUEUE_WAIT.as_secs().to_string())
                .expect("segundos de Retry-After"),
        );
    }
    response
}
