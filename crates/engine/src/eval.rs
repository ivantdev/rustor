use rustor_contracts::ast::{BinaryOperator, BindingId, Expression, ExpressionKind, TypeName};
use rustor_contracts::source::Span;
use rustor_contracts::trace::{AllocationState, LoanState, Value};

use crate::{discrepancy, Interpreter, Result};

pub(super) struct Evaluated {
    pub type_name: TypeName,
    pub payload: Payload,
}

pub(super) enum Payload {
    Scalar {
        value: Value,
        from: Option<BindingId>,
    },
    FreshString {
        content: String,
        from: Option<BindingId>,
    },
    Transfer {
        from: BindingId,
        allocation_id: String,
    },
    Borrow {
        target: BindingId,
        mutable: bool,
    },
}

impl Evaluated {
    fn scalar(type_name: TypeName, value: Value, from: Option<BindingId>) -> Self {
        Self {
            type_name,
            payload: Payload::Scalar { value, from },
        }
    }

    fn string(content: String, from: Option<BindingId>) -> Self {
        Self {
            type_name: TypeName::String,
            payload: Payload::FreshString { content, from },
        }
    }
}

impl Interpreter<'_> {
    pub(super) fn evaluate(&self, expression: &Expression) -> Result<Evaluated> {
        use ExpressionKind::*;
        let span = expression.span;
        match &expression.kind {
            Integer { value } => Ok(Evaluated::scalar(
                TypeName::I32,
                Value::I32 { value: *value },
                None,
            )),
            Boolean { value } => Ok(Evaluated::scalar(
                TypeName::Bool,
                Value::Bool { value: *value },
                None,
            )),
            StringFrom { argument } => Ok(Evaluated::string(self.literal(argument)?.into(), None)),
            Identifier { binding_id } => {
                let binding = self.live_binding(binding_id, span)?;
                self.check_access(
                    binding_id,
                    binding.type_name == TypeName::String,
                    None,
                    span,
                )?;
                let value = binding.value.as_ref().expect("binding vivo");
                match value {
                    Value::I32 { .. } | Value::Bool { .. } => Ok(Evaluated::scalar(
                        binding.type_name,
                        value.clone(),
                        Some(binding.id.clone()),
                    )),
                    Value::String { allocation_id } => Ok(Evaluated {
                        type_name: TypeName::String,
                        payload: Payload::Transfer {
                            from: binding_id.clone(),
                            allocation_id: allocation_id.clone(),
                        },
                    }),
                    Value::Reference { .. } => Err(discrepancy(
                        "El subconjunto no transfiere bindings de referencia.",
                        span,
                    )),
                }
            }
            Binary {
                operator,
                left,
                right,
            } => {
                let left = self.integer(left)?;
                let right = self.integer(right)?;
                let value = match operator {
                    BinaryOperator::Add => left.checked_add(right),
                    BinaryOperator::Subtract => left.checked_sub(right),
                    BinaryOperator::Multiply => left.checked_mul(right),
                }
                .ok_or(discrepancy(
                    "El resultado de la operación está fuera del rango de i32.",
                    span,
                ))?;
                Ok(Evaluated::scalar(TypeName::I32, Value::I32 { value }, None))
            }
            Clone { binding_id } => {
                let binding = self.live_binding(binding_id, span)?;
                self.check_access(binding_id, false, None, span)?;
                let Some(Value::String { allocation_id }) = &binding.value else {
                    return Err(discrepancy("clone requiere un binding String.", span));
                };
                Ok(Evaluated::string(
                    self.content(allocation_id, span)?.into(),
                    Some(binding_id.clone()),
                ))
            }
            Borrow {
                target_binding_id,
                mutable,
            } => {
                let target = self.live_binding(target_binding_id, span)?;
                let type_name = target
                    .type_name
                    .reference(*mutable)
                    .filter(|_| !mutable || target.mutable)
                    .ok_or(discrepancy(
                        "El destino del préstamo no pertenece al subconjunto.",
                        span,
                    ))?;
                self.check_access(target_binding_id, *mutable, None, span)?;
                Ok(Evaluated {
                    type_name,
                    payload: Payload::Borrow {
                        target: target_binding_id.clone(),
                        mutable: *mutable,
                    },
                })
            }
            Dereference {
                reference_binding_id,
            } => {
                let binding =
                    &self.memory.bindings[self.referent(reference_binding_id, false, span)?];
                match binding.value.as_ref() {
                    Some(value @ (Value::I32 { .. } | Value::Bool { .. })) => {
                        Ok(Evaluated::scalar(
                            binding.type_name,
                            value.clone(),
                            Some(binding.id.clone()),
                        ))
                    }
                    _ => Err(discrepancy(
                        "La desreferencia por valor admite i32 o bool.",
                        span,
                    )),
                }
            }
            PushStr { .. } => Err(discrepancy("push_str se admite como instrucción.", span)),
            StringLiteral { .. } => Err(discrepancy(
                "El literal de cadena debe ser argumento de una operación admitida.",
                span,
            )),
        }
    }

    fn integer(&self, expression: &Expression) -> Result<i32> {
        match self.evaluate(expression)?.payload {
            Payload::Scalar {
                value: Value::I32 { value },
                ..
            } => Ok(value),
            _ => Err(discrepancy(
                "La operación requiere un operando i32.",
                expression.span,
            )),
        }
    }

    pub(super) fn literal<'a>(&self, expression: &'a Expression) -> Result<&'a str> {
        match &expression.kind {
            ExpressionKind::StringLiteral { value } => Ok(value),
            _ => Err(discrepancy(
                "Se esperaba un literal de cadena.",
                expression.span,
            )),
        }
    }

    fn content(&self, allocation_id: &str, span: Span) -> Result<&str> {
        self.memory
            .heap
            .iter()
            .find(|allocation| {
                allocation.id == allocation_id && allocation.state == AllocationState::Allocated
            })
            .and_then(|allocation| allocation.content.as_deref())
            .ok_or(discrepancy(
                "Se intentó leer un recurso sin contenido vivo.",
                span,
            ))
    }

    pub(super) fn check_access(
        &self,
        target: &str,
        writing: bool,
        via_loan: Option<&str>,
        span: Span,
    ) -> Result<()> {
        if self.memory.loans.iter().any(|loan| {
            loan.state == LoanState::Active
                && loan.target_binding_id == target
                && Some(loan.id.as_str()) != via_loan
                && (writing || loan.mutable)
        }) {
            return Err(discrepancy(
                "El acceso se superpone con un préstamo activo del modelo.",
                span,
            ));
        }
        Ok(())
    }

    pub(super) fn referent(&self, reference_id: &str, writing: bool, span: Span) -> Result<usize> {
        let reference = self.live_binding(reference_id, span)?;
        let Some(Value::Reference {
            target_binding_id,
            mutable,
            loan_id,
        }) = &reference.value
        else {
            return Err(discrepancy("El binding no contiene una referencia.", span));
        };
        if (writing && !mutable)
            || !self
                .memory
                .loans
                .iter()
                .any(|loan| loan.id == *loan_id && loan.state == LoanState::Active)
        {
            return Err(discrepancy(
                "El préstamo ya terminó o no permite este acceso.",
                span,
            ));
        }
        self.check_access(target_binding_id, writing, Some(loan_id.as_str()), span)?;
        self.live_binding(target_binding_id, span)?;
        self.binding_index(target_binding_id, span)
    }

    pub(super) fn display(&self, expression: &Expression) -> Result<String> {
        let span = expression.span;
        match &expression.kind {
            ExpressionKind::Identifier { binding_id } => {
                let binding = self.live_binding(binding_id, span)?;
                self.check_access(binding_id, false, None, span)?;
                let value = if binding.type_name.is_reference() {
                    self.memory.bindings[self.referent(binding_id, false, span)?]
                        .value
                        .as_ref()
                } else {
                    binding.value.as_ref()
                };
                self.display_value(value.expect("binding vivo"), span)
            }
            ExpressionKind::Dereference {
                reference_binding_id,
            } => {
                let binding =
                    &self.memory.bindings[self.referent(reference_binding_id, false, span)?];
                self.display_value(binding.value.as_ref().expect("binding vivo"), span)
            }
            ExpressionKind::StringLiteral { value } => Ok(value.clone()),
            _ => match self.evaluate(expression)?.payload {
                Payload::Scalar { value, .. } => self.display_value(&value, span),
                Payload::FreshString { content, .. } => Ok(content),
                _ => Err(discrepancy(
                    "El argumento de println! no es una lectura admitida.",
                    span,
                )),
            },
        }
    }

    fn display_value(&self, value: &Value, span: Span) -> Result<String> {
        match value {
            Value::I32 { value } => Ok(value.to_string()),
            Value::Bool { value } => Ok(value.to_string()),
            Value::String { allocation_id } => Ok(self.content(allocation_id, span)?.into()),
            Value::Reference { .. } => {
                Err(discrepancy("No se admiten cadenas de referencias.", span))
            }
        }
    }
}

pub(super) fn unescape_format(format: &str, span: Span) -> Result<String> {
    let mut output = String::new();
    let mut characters = format.chars();
    while let Some(character) = characters.next() {
        if matches!(character, '{' | '}') && characters.next() != Some(character) {
            return Err(discrepancy(
                "El literal de println! contiene un marcador de formato no admitido.",
                span,
            ));
        }
        output.push(character);
    }
    Ok(output)
}
