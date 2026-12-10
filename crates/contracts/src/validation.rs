use std::collections::{HashMap, HashSet};
use std::fmt;
use std::io::{self, Write};

use serde::Serialize;

use crate::ast::{Expression, ExpressionKind, Program, Statement, StatementKind, TypeName};
use crate::limits;
use crate::source::{source_sha256, SourceOffsets, Span};
use crate::trace::{AllocationState, BindingState, LoanState, Snapshot, Trace, TraceEvent, Value};

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum ContractError {
    Invalid(&'static str),
    Limit(&'static str),
}

impl fmt::Display for ContractError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Invalid(detail) => write!(formatter, "Contrato inválido: {detail}"),
            Self::Limit(detail) => write!(formatter, "Presupuesto agotado: {detail}"),
        }
    }
}

impl std::error::Error for ContractError {}

pub fn json_len_within(value: &impl Serialize, limit: usize) -> Result<usize, ContractError> {
    struct Counter {
        length: usize,
        limit: usize,
        exceeded: bool,
    }

    impl Write for Counter {
        fn write(&mut self, bytes: &[u8]) -> io::Result<usize> {
            if bytes.len() > self.limit - self.length {
                self.exceeded = true;
                return Err(io::Error::other("límite JSON"));
            }
            self.length += bytes.len();
            Ok(bytes.len())
        }

        fn flush(&mut self) -> io::Result<()> {
            Ok(())
        }
    }

    let mut counter = Counter {
        length: 0,
        limit,
        exceeded: false,
    };
    match serde_json::to_writer(&mut counter, value) {
        Ok(()) => Ok(counter.length),
        Err(_) if counter.exceeded => Err(ContractError::Limit("tamaño de JSON")),
        Err(_) => Err(ContractError::Invalid("serialización JSON")),
    }
}

impl Program {
    pub fn validate(&self, source: &str) -> Result<(), ContractError> {
        if source.len() > limits::SOURCE_BYTES {
            return Err(ContractError::Limit("tamaño de la fuente"));
        }
        let mut validator = AstSpans {
            offsets: SourceOffsets::new(source),
            ids: HashSet::new(),
        };
        validator.node(&self.id, self.span, 1)?;
        validator.node(&self.main.id, self.main.span, 2)?;
        validator.span(self.main.close_span)?;
        for statement in &self.main.body {
            validator.statement(statement, 3)?;
        }
        Ok(())
    }
}

struct AstSpans<'a> {
    offsets: SourceOffsets,
    ids: HashSet<&'a str>,
}

impl<'a> AstSpans<'a> {
    fn span(&self, span: Span) -> Result<(), ContractError> {
        if !self.offsets.contains(span) {
            return Err(ContractError::Invalid("rango del AST fuera de la fuente"));
        }
        Ok(())
    }

    fn node(&mut self, id: &'a str, span: Span, depth: usize) -> Result<(), ContractError> {
        if self.ids.len() >= limits::AST_NODES || depth > limits::AST_DEPTH {
            return Err(ContractError::Limit("nodos o anidamiento del AST"));
        }
        if id.is_empty() || !self.ids.insert(id) {
            return Err(ContractError::Invalid("identidad de nodo repetida o vacía"));
        }
        self.span(span)
    }

    fn statement(&mut self, statement: &'a Statement, depth: usize) -> Result<(), ContractError> {
        self.node(&statement.id, statement.span, depth)?;
        match &statement.kind {
            StatementKind::Let { initializer, .. } => self.expression(initializer, depth + 1)?,
            StatementKind::Assign { target, value } => {
                self.node(&target.id, target.span, depth + 1)?;
                self.expression(value, depth + 1)?;
            }
            StatementKind::Block {
                close_span, body, ..
            } => {
                self.span(*close_span)?;
                for statement in body {
                    self.statement(statement, depth + 1)?;
                }
            }
            StatementKind::Print { format, argument } => {
                self.expression(format, depth + 1)?;
                if let Some(argument) = argument {
                    self.expression(argument, depth + 1)?;
                }
            }
            StatementKind::Expression { expression } => self.expression(expression, depth + 1)?,
        }
        Ok(())
    }

    fn expression(
        &mut self,
        expression: &'a Expression,
        depth: usize,
    ) -> Result<(), ContractError> {
        self.node(&expression.id, expression.span, depth)?;
        match &expression.kind {
            ExpressionKind::Binary { left, right, .. } => {
                self.expression(left, depth + 1)?;
                self.expression(right, depth + 1)?;
            }
            ExpressionKind::StringFrom { argument } | ExpressionKind::PushStr { argument, .. } => {
                self.expression(argument, depth + 1)?;
            }
            _ => {}
        }
        Ok(())
    }
}

impl Trace {
    pub fn validate(&self) -> Result<(), ContractError> {
        if self.source.len() > limits::SOURCE_BYTES || self.snapshots.len() > limits::SNAPSHOTS {
            return Err(ContractError::Limit("fuente o cantidad de snapshots"));
        }
        json_len_within(self, limits::TRACE_BYTES)?;
        if self.client_revision > limits::CLIENT_REVISION_MAX
            || self.source_sha256 != source_sha256(&self.source)
            || [
                &self.trace_id,
                &self.grammar_revision,
                &self.backend_parser_revision,
                &self.model_version,
                &self.compiler.version,
            ]
            .iter()
            .any(|value| value.is_empty())
        {
            return Err(ContractError::Invalid(
                "identidad, versión, revisión o hash de traza",
            ));
        }
        if self.snapshots.len() < 2
            || !matches!(
                self.snapshots[0].events.first(),
                Some(TraceEvent::Start { .. })
            )
            || !matches!(
                self.snapshots
                    .last()
                    .and_then(|snapshot| snapshot.events.last()),
                Some(TraceEvent::End { .. })
            )
        {
            return Err(ContractError::Invalid("la traza requiere inicio y final"));
        }
        let offsets = SourceOffsets::new(&self.source);
        if self
            .diagnostics
            .iter()
            .any(|diagnostic| !diagnostic.spans_within(&offsets))
        {
            return Err(ContractError::Invalid(
                "rango de diagnóstico fuera de la fuente",
            ));
        }
        let mut history = History::default();
        for (index, snapshot) in self.snapshots.iter().enumerate() {
            if snapshot.stdout.len() > limits::DIDACTIC_STDOUT_BYTES {
                return Err(ContractError::Limit("tamaño de stdout didáctico"));
            }
            if snapshot.index as usize != index
                || snapshot.span.is_some_and(|span| !offsets.contains(span))
            {
                return Err(ContractError::Invalid(
                    "índice o rango de snapshot inválido",
                ));
            }
            history.validate(snapshot)?;
        }
        Ok(())
    }
}

#[derive(Default)]
struct History<'a> {
    scopes: HashSet<&'a str>,
    bindings: HashSet<&'a str>,
    loans: HashSet<&'a str>,
    heap: HashSet<&'a str>,
}

fn index_by_id<T>(
    items: &[T],
    id: impl Fn(&T) -> &String,
) -> Result<HashMap<&str, &T>, ContractError> {
    let mut result = HashMap::with_capacity(items.len());
    for item in items {
        let id = id(item);
        if id.is_empty() || result.insert(id.as_str(), item).is_some() {
            return Err(ContractError::Invalid(
                "identidad duplicada o vacía en snapshot",
            ));
        }
    }
    Ok(result)
}

impl<'a> History<'a> {
    fn validate(&mut self, snapshot: &'a Snapshot) -> Result<(), ContractError> {
        let frames = index_by_id(&snapshot.frames, |item| &item.id)?;
        let scopes = index_by_id(&snapshot.scopes, |item| &item.id)?;
        let bindings = index_by_id(&snapshot.bindings, |item| &item.id)?;
        let heap = index_by_id(&snapshot.heap, |item| &item.id)?;
        let loans = index_by_id(&snapshot.loans, |item| &item.id)?;

        if scopes.values().any(|scope| {
            scope.active
                && (!frames.contains_key(scope.frame_id.as_str())
                    || scope.parent_id.as_deref().is_some_and(|id| {
                        id == scope.id
                            || !scopes.get(id).is_some_and(|parent| {
                                parent.active && parent.frame_id == scope.frame_id
                            })
                    }))
        }) {
            return Err(ContractError::Invalid(
                "marco o ámbito padre de ámbito activo inválido",
            ));
        }

        for binding in &snapshot.bindings {
            let valid = match (&binding.state, &binding.value) {
                (BindingState::Moved | BindingState::Dropped, None) => true,
                (BindingState::Live, Some(value)) => {
                    scopes
                        .get(binding.scope_id.as_str())
                        .is_some_and(|scope| scope.active)
                        && match value {
                            Value::I32 { .. } => binding.type_name == TypeName::I32,
                            Value::Bool { .. } => binding.type_name == TypeName::Bool,
                            Value::String { allocation_id } => {
                                binding.type_name == TypeName::String
                                    && heap.get(allocation_id.as_str()).is_some_and(|allocation| {
                                        allocation.state == AllocationState::Allocated
                                            && allocation.owner_binding_id.as_ref()
                                                == Some(&binding.id)
                                    })
                            }
                            Value::Reference {
                                target_binding_id,
                                mutable,
                                loan_id,
                            } => {
                                binding.type_name.is_reference()
                                    && loans.get(loan_id.as_str()).is_some_and(|loan| {
                                        loan.reference_binding_id == binding.id
                                            && loan.target_binding_id == *target_binding_id
                                            && loan.mutable == *mutable
                                    })
                            }
                        }
                }
                _ => false,
            };
            if !valid {
                return Err(ContractError::Invalid("estado o valor de binding inválido"));
            }
        }

        for allocation in &snapshot.heap {
            let valid = match allocation.state {
                AllocationState::Freed => allocation.owner_binding_id.is_none() && allocation.content.is_none(),
                AllocationState::Allocated => allocation.content.is_some()
                    && allocation.owner_binding_id.as_deref().and_then(|id| bindings.get(id)).is_some_and(|owner| {
                        owner.state == BindingState::Live && matches!(owner.value.as_ref(),
                            Some(Value::String { allocation_id }) if *allocation_id == allocation.id)
                    }),
            };
            if !valid {
                return Err(ContractError::Invalid(
                    "propietario o estado de recurso inválido",
                ));
            }
        }

        let mut active_targets = HashMap::new();
        for loan in snapshot
            .loans
            .iter()
            .filter(|loan| loan.state == LoanState::Active)
        {
            let target = bindings
                .get(loan.target_binding_id.as_str())
                .filter(|binding| binding.state == BindingState::Live);
            let reference = bindings.get(loan.reference_binding_id.as_str());
            let valid = match (target, reference) {
                (Some(target), Some(reference)) => {
                    (!loan.mutable || target.mutable)
                        && reference.state == BindingState::Live
                        && target.type_name.reference(loan.mutable) == Some(reference.type_name)
                        && matches!(reference.value.as_ref(), Some(Value::Reference { loan_id, .. }) if *loan_id == loan.id)
                }
                _ => false,
            };
            let overlapping = active_targets.insert(loan.target_binding_id.as_str(), loan.mutable);
            if !valid || overlapping.is_some_and(|mutable| mutable || loan.mutable) {
                return Err(ContractError::Invalid("préstamo activo inválido"));
            }
        }

        self.scopes.extend(scopes.keys().copied());
        self.bindings.extend(bindings.keys().copied());
        self.heap.extend(heap.keys().copied());
        self.loans.extend(loans.keys().copied());
        for event in &snapshot.events {
            let binding = |id: &str| self.bindings.contains(id);
            let valid = match event {
                TraceEvent::Start { .. } | TraceEvent::End { .. } | TraceEvent::Print { .. } => {
                    true
                }
                TraceEvent::ScopeEnter { scope_id, .. }
                | TraceEvent::ScopeExit { scope_id, .. } => self.scopes.contains(scope_id.as_str()),
                TraceEvent::Declare { binding_id, .. }
                | TraceEvent::Write { binding_id, .. }
                | TraceEvent::Drop { binding_id, .. } => binding(binding_id),
                TraceEvent::Copy {
                    from_binding_id,
                    to_binding_id,
                    ..
                }
                | TraceEvent::Move {
                    from_binding_id,
                    to_binding_id,
                    ..
                } => binding(from_binding_id) && binding(to_binding_id),
                TraceEvent::Clone {
                    from_binding_id,
                    to_binding_id,
                    allocation_id,
                    ..
                } => {
                    binding(from_binding_id)
                        && binding(to_binding_id)
                        && self.heap.contains(allocation_id.as_str())
                }
                TraceEvent::BorrowStart {
                    loan_id,
                    reference_binding_id,
                    target_binding_id,
                    ..
                } => {
                    self.loans.contains(loan_id.as_str())
                        && binding(reference_binding_id)
                        && binding(target_binding_id)
                }
                TraceEvent::BorrowEnd { loan_id, .. } => self.loans.contains(loan_id.as_str()),
                TraceEvent::Free { allocation_id, .. } => {
                    self.heap.contains(allocation_id.as_str())
                }
            };
            if !valid {
                return Err(ContractError::Invalid(
                    "evento con identidad fuera de la traza",
                ));
            }
        }
        Ok(())
    }
}
