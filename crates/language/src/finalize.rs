//! Segunda pasada sobre el AST ya bajado: identidades en preorden, ámbitos, resolución de nombres,
//! tipos del subconjunto y restricciones que dependen de ellos. El paquete web aplica la misma pasada.

use std::collections::HashSet;

use rustor_contracts::ast::{
    AssignTarget, BindingDeclaration, Block, Expression, Identifier, Program, ScopeDeclaration,
    Statement, TypeName,
};
use rustor_contracts::limits::{LimitExceeded, LimitKind, MAX_AST_NODES};
use rustor_contracts::subset::{quote_source, subset_diagnostic, SubsetCode};
use rustor_contracts::{BindingId, Diagnostic, NodeId, ScopeId, SourceIndex, Span};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum UseContext {
    LetInitializer,
    AssignValue,
    Operand,
    PrintArgument,
    Statement,
}

pub(crate) struct Finalizer<'a> {
    source: &'a str,
    index: &'a SourceIndex,
    next_node: u32,
    scopes: Vec<ScopeDeclaration>,
    bindings: Vec<BindingDeclaration>,
    visible: Vec<Vec<(String, BindingId)>>,
    declared_names: HashSet<String>,
    pub(crate) diagnostics: Vec<Diagnostic>,
}

impl<'a> Finalizer<'a> {
    pub(crate) fn new(source: &'a str, index: &'a SourceIndex) -> Self {
        Self {
            source,
            index,
            next_node: 0,
            scopes: Vec::new(),
            bindings: Vec::new(),
            visible: Vec::new(),
            declared_names: HashSet::new(),
            diagnostics: Vec::new(),
        }
    }

    pub(crate) fn finalize(
        mut self,
        program: &mut Program,
    ) -> Result<Vec<Diagnostic>, LimitExceeded> {
        program.id = self.node_id();
        program.main.id = self.node_id();
        self.block(&mut program.main.body, None);
        if self.next_node > MAX_AST_NODES {
            return Err(LimitExceeded {
                limit: LimitKind::AstNodes,
                maximum: MAX_AST_NODES,
            });
        }
        program.scopes = self.scopes;
        program.bindings = self.bindings;
        Ok(self.diagnostics)
    }

    fn node_id(&mut self) -> NodeId {
        let id = NodeId::new(self.next_node);
        self.next_node = self.next_node.saturating_add(1);
        id
    }

    fn report(&mut self, code: SubsetCode, span: Span, argument: Option<&str>) {
        self.diagnostics
            .push(subset_diagnostic(code, Some(span), argument));
    }

    fn quote(&self, span: Span) -> String {
        self.index
            .span_to_byte_range(span)
            .and_then(|range| self.source.get(range))
            .map(quote_source)
            .unwrap_or_default()
    }

    fn block(&mut self, block: &mut Block, parent: Option<ScopeId>) {
        block.id = self.node_id();
        let scope_id = ScopeId::new(u32::try_from(self.scopes.len()).unwrap_or(u32::MAX));
        block.scope_id = scope_id;
        self.scopes.push(ScopeDeclaration {
            id: scope_id,
            parent_id: parent,
            block_id: block.id,
            span: block.span,
        });
        self.visible.push(Vec::new());
        for statement in &mut block.statements {
            self.statement(statement, scope_id);
        }
        self.visible.pop();
    }

    fn statement(&mut self, statement: &mut Statement, scope_id: ScopeId) {
        match statement {
            Statement::Let(node) => {
                node.id = self.node_id();
                if let Some(annotation) = &mut node.type_annotation {
                    annotation.id = self.node_id();
                }
                let inferred = self.expression(&mut node.initializer, UseContext::LetInitializer);
                let value_type = node
                    .type_annotation
                    .as_ref()
                    .map(|annotation| annotation.type_name)
                    .or(inferred);
                if !self.declared_names.insert(node.name.clone()) {
                    let name = node.name.clone();
                    self.report(SubsetCode::DuplicateBinding, node.name_span, Some(&name));
                }
                let binding_id =
                    BindingId::new(u32::try_from(self.bindings.len()).unwrap_or(u32::MAX));
                node.binding_id = binding_id;
                self.bindings.push(BindingDeclaration {
                    id: binding_id,
                    name: node.name.clone(),
                    mutable: node.mutable,
                    value_type,
                    scope_id,
                    declaration_id: node.id,
                    span: node.name_span,
                });
                if let Some(frame) = self.visible.last_mut() {
                    frame.push((node.name.clone(), binding_id));
                }
            }
            Statement::Assign(node) => {
                node.id = self.node_id();
                match &mut node.target {
                    AssignTarget::Binding(identifier) => {
                        let target_type = self.resolve(identifier);
                        if target_type.is_some_and(TypeName::is_reference) {
                            let name = identifier.name.clone();
                            self.report(
                                SubsetCode::UnsupportedReferenceReassign,
                                identifier.span,
                                Some(&name),
                            );
                        }
                    }
                    AssignTarget::Dereference(target) => {
                        target.id = self.node_id();
                        let reference_type = self.resolve(&mut target.reference);
                        if matches!(
                            reference_type,
                            Some(TypeName::MutRefBool | TypeName::MutRefString)
                        ) {
                            self.report(SubsetCode::UnsupportedDereferenceWrite, target.span, None);
                        }
                    }
                }
                self.expression(&mut node.value, UseContext::AssignValue);
            }
            Statement::Block(block) => self.block(block, Some(scope_id)),
            Statement::Print(node) => {
                node.id = self.node_id();
                node.format.id = self.node_id();
                if let Some(argument) = &mut node.argument {
                    self.expression(argument, UseContext::PrintArgument);
                }
            }
            Statement::Expression(node) => {
                node.id = self.node_id();
                self.expression(&mut node.expression, UseContext::Statement);
            }
        }
    }

    fn resolve(&mut self, identifier: &mut Identifier) -> Option<TypeName> {
        identifier.id = self.node_id();
        let binding_id = self
            .visible
            .iter()
            .rev()
            .flat_map(|frame| frame.iter().rev())
            .find(|(name, _)| *name == identifier.name)
            .map(|(_, id)| *id);
        identifier.binding_id = binding_id;
        let index = usize::try_from(binding_id?.index()).ok()?;
        self.bindings
            .get(index)
            .and_then(|binding| binding.value_type)
    }

    fn expression(&mut self, expression: &mut Expression, context: UseContext) -> Option<TypeName> {
        match expression {
            Expression::Integer(node) => {
                node.id = self.node_id();
                Some(TypeName::I32)
            }
            Expression::Boolean(node) => {
                node.id = self.node_id();
                Some(TypeName::Bool)
            }
            Expression::StringLiteral(node) => {
                node.id = self.node_id();
                None
            }
            Expression::Identifier(node) => {
                let value_type = self.resolve(node);
                let copies_reference = matches!(
                    context,
                    UseContext::LetInitializer | UseContext::AssignValue | UseContext::Operand
                );
                if copies_reference && value_type.is_some_and(TypeName::is_reference) {
                    let name = node.name.clone();
                    self.report(SubsetCode::UnsupportedReferenceUse, node.span, Some(&name));
                    return None;
                }
                value_type
            }
            Expression::Binary(node) => {
                node.id = self.node_id();
                let left = self.expression(&mut node.left, UseContext::Operand);
                let right = self.expression(&mut node.right, UseContext::Operand);
                if left == Some(TypeName::String) || right == Some(TypeName::String) {
                    self.report(SubsetCode::UnsupportedOperandType, node.span, None);
                    return None;
                }
                (left == Some(TypeName::I32) && right == Some(TypeName::I32))
                    .then_some(TypeName::I32)
            }
            Expression::StringFrom(node) => {
                node.id = self.node_id();
                node.argument.id = self.node_id();
                Some(TypeName::String)
            }
            Expression::Clone(node) => {
                node.id = self.node_id();
                match self.resolve(&mut node.receiver) {
                    Some(TypeName::String) => Some(TypeName::String),
                    Some(_) => {
                        self.report(SubsetCode::UnsupportedCloneReceiver, node.span, None);
                        None
                    }
                    None => None,
                }
            }
            Expression::Borrow(node) => {
                node.id = self.node_id();
                match self.resolve(&mut node.target) {
                    Some(target) if target.is_reference() => {
                        self.report(SubsetCode::UnsupportedReferenceChain, node.span, None);
                        None
                    }
                    Some(target) => target.reference_to(node.mutable),
                    None => None,
                }
            }
            Expression::Dereference(node) => {
                node.id = self.node_id();
                match self.resolve(&mut node.reference) {
                    Some(reference) if reference.referent() == Some(TypeName::String) => {
                        let text = self.quote(node.span);
                        self.report(SubsetCode::UnsupportedDereference, node.span, Some(&text));
                        None
                    }
                    Some(reference) => reference.referent(),
                    None => None,
                }
            }
            Expression::PushStr(node) => {
                node.id = self.node_id();
                let receiver = self.resolve(&mut node.receiver);
                node.argument.id = self.node_id();
                if receiver.is_some_and(TypeName::is_reference) {
                    self.report(SubsetCode::UnsupportedMethodReceiver, node.span, None);
                }
                None
            }
        }
    }
}
