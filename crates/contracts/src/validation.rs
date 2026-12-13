use std::collections::{HashMap, HashSet};
use std::fmt;
use std::io::{self, Write};

use serde::Serialize;

use crate::ast::{Program, TypeName};
use crate::limits;
use crate::positions::SourceIndex;
use crate::source::{source_sha256, stdin_sha256};
use crate::trace::{
    AllocationState, Binding, BindingState, Loan, LoanState, Snapshot, Trace, TraceEvent, Value,
};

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
        crate::validate::validate_program(self, source)
            .map_err(|_| ContractError::Invalid("AST normalizado inválido"))
    }
}

impl Trace {
    pub fn validate(&self) -> Result<(), ContractError> {
        if self.source.len() > limits::SOURCE_BYTES
            || self.stdin.len() > limits::STDIN_BYTES
            || self.snapshots.len() > limits::SNAPSHOTS
        {
            return Err(ContractError::Limit(
                "fuente, stdin o cantidad de snapshots",
            ));
        }
        json_len_within(self, limits::TRACE_BYTES)?;
        if self.client_revision > limits::CLIENT_REVISION_MAX
            || self.source_sha256 != source_sha256(&self.source)
            || (self.contract_version == crate::ContractVersion::V0_2
                && self.stdin_sha256 != stdin_sha256(&self.stdin))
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
        let offsets = SourceIndex::new(&self.source)
            .map_err(|_| ContractError::Limit("tamaño de la fuente"))?;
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
                || snapshot
                    .span
                    .is_some_and(|span| !offsets.is_valid_span(span))
            {
                return Err(ContractError::Invalid(
                    "índice o rango de snapshot inválido",
                ));
            }
            history.validate(snapshot)?;
            if let Some(runtime) = &snapshot.runtime {
                if snapshot.stdout.len() + runtime.stderr.len() > limits::DIDACTIC_STDOUT_BYTES {
                    return Err(ContractError::Limit("salida capturada MIR"));
                }
                runtime.validate(&offsets, self.stdin.len())?;
            }
        }
        Ok(())
    }
}

impl crate::trace::RuntimeState {
    pub fn validate(&self, source: &SourceIndex, stdin_len: usize) -> Result<(), ContractError> {
        use crate::trace::{RuntimeArray, RuntimeSegment, RuntimeValue};
        if self.stdin_offset > stdin_len
            || self.stderr.len() > limits::DIDACTIC_STDOUT_BYTES
            || self.stack.frames.len() > 128
            || self.heap.ids.len() != self.heap.locations.len()
        {
            return Err(ContractError::Invalid("límites de memoria MIR"));
        }
        let frames = self
            .stack
            .frames
            .iter()
            .map(|f| &f.id)
            .collect::<HashSet<_>>();
        let heaps = self.heap.ids.iter().collect::<HashSet<_>>();
        if frames.len() != self.stack.frames.len()
            || heaps.len() != self.heap.ids.len()
            || frames.iter().any(|id| id.is_empty())
            || heaps.iter().any(|id| id.is_empty())
        {
            return Err(ContractError::Invalid("identidades de memoria MIR"));
        }
        let mut pending = self
            .heap
            .locations
            .iter()
            .map(|v| (v, 0))
            .collect::<Vec<_>>();
        for frame in &self.stack.frames {
            if frame.location.is_some_and(|s| !source.is_valid_span(s)) {
                return Err(ContractError::Invalid("rango de frame MIR"));
            }
            let mut scope_ids = HashSet::new();
            if frame.scopes.len() > 128 {
                return Err(ContractError::Limit("ámbitos MIR"));
            }
            for scope in &frame.scopes {
                if scope.id.is_empty()
                    || scope.name.is_empty()
                    || !source.is_valid_span(scope.span)
                    || scope
                        .parent_id
                        .as_ref()
                        .is_some_and(|id| !scope_ids.contains(id))
                    || !scope_ids.insert(scope.id.clone())
                {
                    return Err(ContractError::Invalid("ámbitos MIR"));
                }
            }
            if frame.locals.iter().any(|local| {
                local
                    .rust_type
                    .as_ref()
                    .is_some_and(|ty| ty.is_empty() || ty.len() > 4096)
                    || local
                        .scope_id
                        .as_ref()
                        .is_some_and(|id| !scope_ids.contains(id))
            }) {
                return Err(ContractError::Invalid("ámbito de local MIR"));
            }
            pending.extend(frame.locals.iter().map(|local| (&local.value, 0)));
        }
        let mut count = 0;
        while let Some((value, depth)) = pending.pop() {
            count += 1;
            if depth > 64 || count > 10000 {
                return Err(ContractError::Limit("complejidad de memoria MIR"));
            }
            match value {
                RuntimeValue::Tuple(items) | RuntimeValue::Array(RuntimeArray::All(items)) => {
                    pending.extend(items.iter().map(|v| (v, depth + 1)))
                }
                RuntimeValue::Array(RuntimeArray::Only(items, last)) => {
                    pending.extend(items.iter().map(|v| (v, depth + 1)));
                    pending.push((last, depth + 1));
                }
                RuntimeValue::Adt { fields, .. } => {
                    pending.extend(fields.iter().map(|(_, v)| (v, depth + 1)))
                }
                RuntimeValue::Pointer { path, .. } => {
                    let valid = match &path.segment {
                        RuntimeSegment::Heap { index } => *index < self.heap.locations.len(),
                        RuntimeSegment::Stack { frame, local } => {
                            self.stack.frames.get(*frame).is_some_and(|f| {
                                f.locals
                                    .iter()
                                    .any(|v| v.id.as_ref().unwrap_or(&v.name) == local)
                            })
                        }
                    };
                    if !valid || path.parts.len() > 64 {
                        return Err(ContractError::Invalid("destino de puntero MIR"));
                    }
                }
                _ => {}
            }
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

        validate_active_loans(&snapshot.loans, &bindings)?;

        self.scopes.extend(scopes.keys().copied());
        self.bindings.extend(bindings.keys().copied());
        self.heap.extend(heap.keys().copied());
        self.loans.extend(loans.keys().copied());
        self.validate_events(&snapshot.events)
    }

    fn validate_events(&self, events: &[TraceEvent]) -> Result<(), ContractError> {
        for event in events {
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

fn validate_active_loans(
    loans: &[Loan],
    bindings: &HashMap<&str, &Binding>,
) -> Result<(), ContractError> {
    let mut active_targets = HashMap::new();
    for loan in loans.iter().filter(|loan| loan.state == LoanState::Active) {
        let target = bindings
            .get(loan.target_binding_id.as_str())
            .filter(|binding| binding.state == BindingState::Live);
        let reference = bindings.get(loan.reference_binding_id.as_str());
        let valid = match (target, reference) {
            (Some(target), Some(reference)) => {
                (!loan.mutable || target.mutable)
                    && reference.state == BindingState::Live
                    && target.type_name.reference_to(loan.mutable) == Some(reference.type_name)
                    && matches!(reference.value.as_ref(), Some(Value::Reference { loan_id, .. }) if *loan_id == loan.id)
            }
            _ => false,
        };
        let overlapping = active_targets.insert(loan.target_binding_id.as_str(), loan.mutable);
        if !valid || overlapping.is_some_and(|mutable| mutable || loan.mutable) {
            return Err(ContractError::Invalid("préstamo activo inválido"));
        }
    }
    Ok(())
}
