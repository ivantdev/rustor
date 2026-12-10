mod eval;
mod last_use;

use std::collections::HashMap;
use std::time::Instant;

use rustor_contracts::api::AnalyzeRequest;
use rustor_contracts::ast::{
    AssignmentTargetKind, ExpressionKind, Program, Statement, StatementKind, TypeName,
};
use rustor_contracts::diagnostic::Diagnostic;
use rustor_contracts::limits;
use rustor_contracts::source::{source_sha256, Span};
use rustor_contracts::trace::{
    Allocation, AllocationKind, AllocationState, Binding, BindingState, Compiler, CompilerStatus,
    ExecutionKind, Frame, Loan, LoanState, Scope, Snapshot, Trace, TraceEvent, Value,
};
use rustor_contracts::{json_len_within, ContractError, Edition, CONTRACT_VERSION};

use eval::{Evaluated, Payload};

pub const MODEL_VERSION: &str = env!("CARGO_PKG_VERSION");
const MAIN_FRAME: &str = "frame:main";

pub struct TraceMetadata {
    pub trace_id: String,
    pub grammar_revision: String,
    pub backend_parser_revision: String,
    pub compiler_version: String,
    pub diagnostics: Vec<Diagnostic>,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum ModelError {
    Limit(&'static str),
    Timeout,
    Discrepancy {
        message: &'static str,
        span: Option<Span>,
    },
}

impl From<ContractError> for ModelError {
    fn from(error: ContractError) -> Self {
        match error {
            ContractError::Invalid(message) => Self::Discrepancy {
                message,
                span: None,
            },
            ContractError::Limit(limit) => Self::Limit(limit),
        }
    }
}

type Result<T> = std::result::Result<T, ModelError>;

fn discrepancy(message: &'static str, span: Span) -> ModelError {
    ModelError::Discrepancy {
        message,
        span: Some(span),
    }
}

/// Interprets a resolved AST from the exact request already accepted by the compiler.
pub fn interpret(
    program: &Program,
    request: &AnalyzeRequest,
    metadata: TraceMetadata,
    deadline: Instant,
) -> Result<Trace> {
    request.validate()?;
    program.validate(&request.source)?;
    let trace = Trace {
        contract_version: CONTRACT_VERSION,
        trace_id: metadata.trace_id,
        client_revision: request.client_revision,
        source: request.source.clone(),
        source_sha256: source_sha256(&request.source),
        execution_kind: ExecutionKind::Didactic,
        grammar_revision: metadata.grammar_revision,
        backend_parser_revision: metadata.backend_parser_revision,
        model_version: MODEL_VERSION.into(),
        compiler: Compiler {
            version: metadata.compiler_version,
            edition: Edition::Rust2021,
            status: CompilerStatus::Accepted,
        },
        diagnostics: metadata.diagnostics,
        snapshots: Vec::new(),
    };
    let mut interpreter = Interpreter {
        bytes: json_len_within(&trace, limits::TRACE_BYTES)?,
        trace,
        deadline,
        memory: Memory::default(),
        scope_stack: Vec::new(),
        last_uses: last_use::collect(&program.main.body),
    };
    interpreter.memory.frames.push(Frame {
        id: MAIN_FRAME.into(),
        name: "main".into(),
    });
    let entry = interpreter.enter_scope(&program.main.scope_id, program.main.span)?;
    interpreter.snapshot(
        None,
        vec![
            TraceEvent::Start {
                message: "Comienza main.".into(),
            },
            entry,
        ],
    )?;
    interpreter.run(&program.main.body)?;
    interpreter.exit_scope(program.main.close_span, true)?;
    interpreter.trace.validate()?;
    interpreter.check_deadline()?;
    Ok(interpreter.trace)
}

#[derive(Default)]
struct Memory {
    frames: Vec<Frame>,
    scopes: Vec<Scope>,
    bindings: Vec<Binding>,
    heap: Vec<Allocation>,
    loans: Vec<Loan>,
    stdout: String,
}

struct Interpreter<'a> {
    trace: Trace,
    bytes: usize,
    deadline: Instant,
    memory: Memory,
    scope_stack: Vec<usize>,
    last_uses: HashMap<&'a str, &'a str>,
}

impl Interpreter<'_> {
    fn check_deadline(&self) -> Result<()> {
        if Instant::now() >= self.deadline {
            return Err(ModelError::Timeout);
        }
        Ok(())
    }

    fn snapshot(&mut self, span: Option<Span>, events: Vec<TraceEvent>) -> Result<()> {
        self.check_deadline()?;
        let index = self.trace.snapshots.len();
        if index >= limits::SNAPSHOTS {
            return Err(ModelError::Limit("cantidad de snapshots"));
        }
        let step = Snapshot {
            index: index as u32,
            span,
            events,
            frames: self.memory.frames.clone(),
            scopes: self.memory.scopes.clone(),
            bindings: self.memory.bindings.clone(),
            heap: self.memory.heap.clone(),
            loans: self.memory.loans.clone(),
            stdout: self.memory.stdout.clone(),
        };
        self.bytes += usize::from(index != 0);
        let remaining = limits::TRACE_BYTES
            .checked_sub(self.bytes)
            .ok_or(ModelError::Limit("tamaño de traza"))?;
        self.bytes += json_len_within(&step, remaining)?;
        self.trace.snapshots.push(step);
        Ok(())
    }

    fn run(&mut self, statements: &[Statement]) -> Result<()> {
        for statement in statements {
            self.check_deadline()?;
            self.statement(statement)?;
        }
        Ok(())
    }

    fn statement(&mut self, statement: &Statement) -> Result<()> {
        let span = statement.span;
        let mut events = Vec::new();
        match &statement.kind {
            StatementKind::Let {
                binding_id,
                name,
                mutable,
                annotation,
                initializer,
            } => {
                let value = self.evaluate(initializer)?;
                if annotation.is_some_and(|annotation| annotation != value.type_name)
                    || binding_id.is_empty()
                    || self
                        .memory
                        .bindings
                        .iter()
                        .any(|binding| binding.id == *binding_id || binding.name == *name)
                {
                    return Err(discrepancy(
                        "La declaración no coincide con un binding único del AST.",
                        span,
                    ));
                }
                let scope_id = self.memory.scopes[*self.scope_stack.last().expect("ámbito activo")]
                    .id
                    .clone();
                let index = self.memory.bindings.len();
                self.memory.bindings.push(Binding {
                    id: binding_id.clone(),
                    name: name.clone(),
                    type_name: value.type_name,
                    mutable: *mutable,
                    scope_id,
                    state: BindingState::Live,
                    value: None,
                });
                self.store(index, value, true, span, &mut events)?;
            }
            StatementKind::Assign { target, value } => {
                let value = self.evaluate(value)?;
                let reference = match &target.kind {
                    AssignmentTargetKind::Binding { .. } => None,
                    AssignmentTargetKind::Dereference {
                        reference_binding_id,
                    } => Some(reference_binding_id.as_str()),
                };
                // An assignment evaluates the RHS before writing the destination.
                self.finish_loans(&statement.id, reference, &mut events);
                let index = match &target.kind {
                    AssignmentTargetKind::Binding { binding_id } => {
                        let index = self.binding_index(binding_id, target.span)?;
                        let binding = &self.memory.bindings[index];
                        if !binding.mutable || binding.type_name.is_reference() {
                            return Err(discrepancy(
                                "La asignación requiere un binding mutable del subconjunto.",
                                target.span,
                            ));
                        }
                        self.check_access(binding_id, true, None, target.span)?;
                        index
                    }
                    AssignmentTargetKind::Dereference {
                        reference_binding_id,
                    } => {
                        let index = self.referent(reference_binding_id, true, target.span)?;
                        if self.memory.bindings[index].type_name != TypeName::I32 {
                            return Err(discrepancy(
                                "Solo se admite escribir i32 mediante una referencia mutable.",
                                target.span,
                            ));
                        }
                        index
                    }
                };
                self.store(index, value, false, span, &mut events)?;
            }
            StatementKind::Block {
                scope_id,
                close_span,
                body,
            } => {
                let entry = self.enter_scope(scope_id, span)?;
                self.snapshot(Some(span), vec![entry])?;
                self.run(body)?;
                return self.exit_scope(*close_span, false);
            }
            StatementKind::Print { format, argument } => {
                let format = self.literal(format)?;
                let mut text = match argument {
                    Some(argument) if format == "{}" => self.display(argument)?,
                    None => eval::unescape_format(format, span)?,
                    Some(_) => {
                        return Err(discrepancy("El formato con argumento debe ser {}.", span))
                    }
                };
                text.push('\n');
                if text.len() > limits::DIDACTIC_STDOUT_BYTES - self.memory.stdout.len() {
                    return Err(ModelError::Limit("tamaño de stdout didáctico"));
                }
                self.memory.stdout.push_str(&text);
                events.push(TraceEvent::Print {
                    message: "Se añade una línea a la salida.".into(),
                    text,
                });
            }
            StatementKind::Expression { expression } => self.discard(expression, &mut events)?,
        }
        self.finish_loans(&statement.id, None, &mut events);
        self.snapshot(Some(span), events)
    }

    fn enter_scope(&mut self, id: &str, span: Span) -> Result<TraceEvent> {
        if id.is_empty() || self.memory.scopes.iter().any(|scope| scope.id == id) {
            return Err(discrepancy(
                "El ámbito del AST tiene una identidad repetida o vacía.",
                span,
            ));
        }
        let parent_id = self
            .scope_stack
            .last()
            .map(|&index| self.memory.scopes[index].id.clone());
        self.scope_stack.push(self.memory.scopes.len());
        self.memory.scopes.push(Scope {
            id: id.into(),
            parent_id,
            frame_id: MAIN_FRAME.into(),
            active: true,
        });
        Ok(TraceEvent::ScopeEnter {
            message: "Se entra en el ámbito.".into(),
            scope_id: id.into(),
        })
    }

    fn exit_scope(&mut self, span: Span, main: bool) -> Result<()> {
        let scope_index = self.scope_stack.pop().expect("ámbito activo");
        let id = self.memory.scopes[scope_index].id.clone();
        for index in (0..self.memory.bindings.len()).rev() {
            let binding = &self.memory.bindings[index];
            if binding.scope_id == id && binding.state == BindingState::Live {
                let mut events = Vec::new();
                self.drop_binding(index, span, &mut events)?;
                self.snapshot(Some(span), events)?;
            }
        }
        self.memory.scopes[scope_index].active = false;
        let mut events = vec![TraceEvent::ScopeExit {
            message: "Termina el ámbito.".into(),
            scope_id: id,
        }];
        if main {
            self.memory.frames.clear();
            events.push(TraceEvent::End {
                message: "El programa termina.".into(),
            });
        }
        self.snapshot(Some(span), events)
    }

    fn binding_index(&self, id: &str, span: Span) -> Result<usize> {
        self.memory
            .bindings
            .iter()
            .position(|binding| {
                binding.id == id
                    && self
                        .memory
                        .scopes
                        .iter()
                        .any(|scope| scope.id == binding.scope_id && scope.active)
            })
            .ok_or(discrepancy(
                "El binding resuelto no está en un ámbito activo.",
                span,
            ))
    }

    fn live_binding(&self, id: &str, span: Span) -> Result<&Binding> {
        let binding = &self.memory.bindings[self.binding_index(id, span)?];
        if binding.state != BindingState::Live || binding.value.is_none() {
            return Err(discrepancy(
                "Se intentó usar un binding sin un valor vivo.",
                span,
            ));
        }
        Ok(binding)
    }

    fn store(
        &mut self,
        index: usize,
        value: Evaluated,
        declare: bool,
        span: Span,
        events: &mut Vec<TraceEvent>,
    ) -> Result<()> {
        if self.memory.bindings[index].type_name != value.type_name
            || (!declare && value.type_name.is_reference())
        {
            return Err(discrepancy(
                "El valor no coincide con el tipo del binding.",
                span,
            ));
        }
        let destination = self.memory.bindings[index].id.clone();
        let name = self.memory.bindings[index].name.clone();

        // Taking ownership must happen before discarding the old destination, even in `s = s`.
        if let Payload::Transfer { from, .. } = &value.payload {
            let origin = self.binding_index(from, span)?;
            self.memory.bindings[origin].state = BindingState::Moved;
            self.memory.bindings[origin].value = None;
        }
        if matches!(
            self.memory.bindings[index].value,
            Some(Value::String { .. })
        ) {
            self.drop_binding(index, span, events)?;
        }

        let (stored, event) = match value.payload {
            Payload::Scalar { value, from } => (
                value,
                from.map(|from_binding_id| TraceEvent::Copy {
                    message: format!("Se copia un valor a {name}."),
                    from_binding_id,
                    to_binding_id: destination.clone(),
                }),
            ),
            Payload::FreshString { content, from } => {
                let allocation_id = self.allocate(content, &destination);
                let event = from.map(|from_binding_id| TraceEvent::Clone {
                    message: format!("{name} recibe un String independiente."),
                    from_binding_id,
                    to_binding_id: destination.clone(),
                    allocation_id: allocation_id.clone(),
                });
                (Value::String { allocation_id }, event)
            }
            Payload::Transfer {
                from,
                allocation_id,
            } => {
                self.allocation_mut(&allocation_id, span)?.owner_binding_id =
                    Some(destination.clone());
                (
                    Value::String { allocation_id },
                    Some(TraceEvent::Move {
                        message: format!("{name} recibe la propiedad del recurso."),
                        from_binding_id: from,
                        to_binding_id: destination.clone(),
                    }),
                )
            }
            Payload::Borrow { target, mutable } => {
                let loan_id = format!("loan:{}", self.memory.loans.len() + 1);
                self.memory.loans.push(Loan {
                    id: loan_id.clone(),
                    reference_binding_id: destination.clone(),
                    target_binding_id: target.clone(),
                    mutable,
                    state: LoanState::Active,
                });
                (
                    Value::Reference {
                        target_binding_id: target.clone(),
                        mutable,
                        loan_id: loan_id.clone(),
                    },
                    Some(TraceEvent::BorrowStart {
                        message: format!(
                            "{name} recibe un préstamo {}.",
                            if mutable { "mutable" } else { "compartido" }
                        ),
                        loan_id,
                        reference_binding_id: destination.clone(),
                        target_binding_id: target,
                        mutable,
                    }),
                )
            }
        };
        self.memory.bindings[index].state = BindingState::Live;
        self.memory.bindings[index].value = Some(stored);
        events.push(event.unwrap_or_else(|| {
            if declare {
                TraceEvent::Declare {
                    message: format!("Se declara {name}."),
                    binding_id: destination,
                }
            } else {
                TraceEvent::Write {
                    message: format!("Se actualiza {name}."),
                    binding_id: destination,
                }
            }
        }));
        Ok(())
    }

    fn allocate(&mut self, content: String, owner: &str) -> String {
        let id = format!("heap:{}", self.memory.heap.len() + 1);
        self.memory.heap.push(Allocation {
            id: id.clone(),
            kind: AllocationKind::String,
            state: AllocationState::Allocated,
            owner_binding_id: Some(owner.into()),
            content: Some(content),
        });
        id
    }

    fn allocation_mut(&mut self, id: &str, span: Span) -> Result<&mut Allocation> {
        self.memory
            .heap
            .iter_mut()
            .find(|allocation| {
                allocation.id == id && allocation.state == AllocationState::Allocated
            })
            .ok_or(discrepancy("El recurso no está asignado.", span))
    }

    fn free(
        &mut self,
        allocation_id: String,
        span: Span,
        events: &mut Vec<TraceEvent>,
    ) -> Result<()> {
        let allocation = self.allocation_mut(&allocation_id, span)?;
        allocation.state = AllocationState::Freed;
        allocation.owner_binding_id = None;
        allocation.content = None;
        events.push(TraceEvent::Free {
            message: "Se libera el recurso del String.".into(),
            allocation_id,
        });
        Ok(())
    }

    fn drop_binding(
        &mut self,
        index: usize,
        span: Span,
        events: &mut Vec<TraceEvent>,
    ) -> Result<()> {
        let binding = &mut self.memory.bindings[index];
        let value = binding.value.take();
        binding.state = BindingState::Dropped;
        events.push(TraceEvent::Drop {
            message: format!("Deja de estar vivo el valor de {}.", binding.name),
            binding_id: binding.id.clone(),
        });
        match value {
            Some(Value::String { allocation_id }) => self.free(allocation_id, span, events)?,
            Some(Value::Reference { loan_id, .. }) => {
                if let Some(loan) = self
                    .memory
                    .loans
                    .iter_mut()
                    .find(|loan| loan.id == loan_id && loan.state == LoanState::Active)
                {
                    Self::end_loan(loan, events);
                }
            }
            _ => {}
        }
        Ok(())
    }

    fn finish_loans(&mut self, statement: &str, keep: Option<&str>, events: &mut Vec<TraceEvent>) {
        for loan in &mut self.memory.loans {
            let reference = loan.reference_binding_id.as_str();
            if loan.state == LoanState::Active
                && keep != Some(reference)
                && self
                    .last_uses
                    .get(reference)
                    .is_none_or(|&last| last == statement)
            {
                Self::end_loan(loan, events);
            }
        }
    }

    fn end_loan(loan: &mut Loan, events: &mut Vec<TraceEvent>) {
        loan.state = LoanState::Ended;
        events.push(TraceEvent::BorrowEnd {
            message: "Finaliza el préstamo tras su último uso.".into(),
            loan_id: loan.id.clone(),
        });
    }

    fn discard(
        &mut self,
        expression: &rustor_contracts::ast::Expression,
        events: &mut Vec<TraceEvent>,
    ) -> Result<()> {
        use ExpressionKind::PushStr;
        if let PushStr {
            binding_id,
            argument,
        } = &expression.kind
        {
            let span = expression.span;
            let argument = self.literal(argument)?;
            let binding = self.live_binding(binding_id, span)?;
            self.check_access(binding_id, true, None, span)?;
            match binding.value.as_ref() {
                Some(Value::String { allocation_id }) if binding.mutable => {
                    let allocation_id = allocation_id.clone();
                    let name = binding.name.clone();
                    self.allocation_mut(&allocation_id, span)?
                        .content
                        .as_mut()
                        .expect("String asignado")
                        .push_str(argument);
                    events.push(TraceEvent::Write {
                        message: format!("Se añade texto al String de {name}."),
                        binding_id: binding_id.clone(),
                    });
                    return Ok(());
                }
                _ => {
                    return Err(discrepancy(
                        "push_str requiere un String mutable directo.",
                        span,
                    ))
                }
            }
        }
        match self.evaluate(expression)?.payload {
            Payload::Transfer {
                from,
                allocation_id,
            } => {
                let index = self.binding_index(&from, expression.span)?;
                self.memory.bindings[index].state = BindingState::Moved;
                self.memory.bindings[index].value = None;
                events.push(TraceEvent::Drop {
                    message: "Se descarta el String consumido por la instrucción.".into(),
                    binding_id: from,
                });
                self.free(allocation_id, expression.span, events)?;
            }
            Payload::Borrow { .. } => {
                return Err(discrepancy(
                    "Un préstamo debe inicializar una referencia directa.",
                    expression.span,
                ))
            }
            Payload::Scalar { .. } | Payload::FreshString { .. } => {}
        }
        Ok(())
    }
}
