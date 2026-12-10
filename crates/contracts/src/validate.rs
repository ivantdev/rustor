use std::collections::HashMap;

use crate::analysis::LanguageAnalysis;
use crate::ast::{
    AssignTarget, BindingDeclaration, Block, Expression, Identifier, LetStatement, PrintPiece,
    Program, Statement, StringLiteral,
};
use crate::diagnostic::Diagnostic;
use crate::ids::{BindingId, NodeId, ScopeId};
use crate::positions::SourceIndex;
use crate::span::Span;

/// Incumplimiento semántico del contrato que la deserialización estructural no detecta.
#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error)]
#[error("{location}: {problem}")]
pub struct ContractViolation {
    pub location: String,
    pub problem: String,
}

fn violation(location: impl Into<String>, problem: impl Into<String>) -> ContractViolation {
    ContractViolation {
        location: location.into(),
        problem: problem.into(),
    }
}

pub fn validate_analysis(
    analysis: &LanguageAnalysis,
    source: &str,
) -> Result<(), Vec<ContractViolation>> {
    let mut violations = diagnostics_violations(&analysis.diagnostics, source);
    if let Some(program) = &analysis.ast {
        if let Err(program_violations) = validate_program(program, source) {
            violations.extend(program_violations);
        }
        if analysis.diagnostics.iter().any(Diagnostic::is_error) {
            violations.push(violation(
                "analysis",
                "un AST ejecutable no puede acompañar diagnósticos de error",
            ));
        }
    }
    if violations.is_empty() {
        Ok(())
    } else {
        Err(violations)
    }
}

pub fn validate_diagnostics(
    diagnostics: &[Diagnostic],
    source: &str,
) -> Result<(), Vec<ContractViolation>> {
    let violations = diagnostics_violations(diagnostics, source);
    if violations.is_empty() {
        Ok(())
    } else {
        Err(violations)
    }
}

fn diagnostics_violations(diagnostics: &[Diagnostic], source: &str) -> Vec<ContractViolation> {
    let mut violations = Vec::new();
    let index = match SourceIndex::new(source) {
        Ok(index) => index,
        Err(error) => return vec![violation("source", error.to_string())],
    };
    for (position, diagnostic) in diagnostics.iter().enumerate() {
        let location = format!("diagnostics[{position}]");
        if let Some(span) = diagnostic.span {
            if !index.is_valid_span(span) {
                violations.push(violation(
                    &location,
                    format!("span {span:?} inválido para la fuente"),
                ));
            }
        }
        if diagnostic.message.trim().is_empty() {
            violations.push(violation(&location, "mensaje vacío"));
        }
        for (related_position, related) in diagnostic.related.iter().enumerate() {
            if let Some(span) = related.span {
                if !index.is_valid_span(span) {
                    violations.push(violation(
                        format!("{location}.related[{related_position}]"),
                        format!("span {span:?} inválido para la fuente"),
                    ));
                }
            }
        }
    }
    violations
}

pub fn validate_program(program: &Program, source: &str) -> Result<(), Vec<ContractViolation>> {
    let index = match SourceIndex::new(source) {
        Ok(index) => index,
        Err(error) => return Err(vec![violation("source", error.to_string())]),
    };
    let mut checker = ProgramChecker::new(program, &index);
    checker.check();
    if checker.violations.is_empty() {
        Ok(())
    } else {
        Err(checker.violations)
    }
}

struct ProgramChecker<'a> {
    program: &'a Program,
    index: &'a SourceIndex,
    violations: Vec<ContractViolation>,
    next_node: u32,
    next_scope: u32,
    bindings: HashMap<BindingId, &'a BindingDeclaration>,
    declared_lets: u32,
}

impl<'a> ProgramChecker<'a> {
    fn new(program: &'a Program, index: &'a SourceIndex) -> Self {
        Self {
            program,
            index,
            violations: Vec::new(),
            next_node: 0,
            next_scope: 0,
            bindings: HashMap::new(),
            declared_lets: 0,
        }
    }

    fn report(&mut self, location: impl Into<String>, problem: impl Into<String>) {
        self.violations.push(violation(location, problem));
    }

    fn check(&mut self) {
        let program = self.program;
        let whole = Span::new(0, self.index.utf16_len());
        if program.span != whole {
            self.report("program", format!("el programa debe cubrir {whole:?}"));
        }
        self.node(program.id, program.span, whole, "program");
        self.check_binding_table();
        self.check_scope_table();
        let main = &program.main;
        self.node(main.id, main.span, program.span, "main");
        self.span_inside(main.name_span, main.span, "main.nameSpan");
        self.block(&main.body, main.span, None);
        let expected_scopes = u32::try_from(program.scopes.len()).unwrap_or(u32::MAX);
        if self.next_scope != expected_scopes {
            self.report(
                "scopes",
                "la tabla de ámbitos no coincide con los bloques del AST",
            );
        }
        let expected_bindings = u32::try_from(program.bindings.len()).unwrap_or(u32::MAX);
        if self.declared_lets != expected_bindings {
            self.report(
                "bindings",
                "la tabla de bindings no coincide con las declaraciones `let`",
            );
        }
    }

    fn check_binding_table(&mut self) {
        let program = self.program;
        for (position, binding) in program.bindings.iter().enumerate() {
            let expected = BindingId::new(u32::try_from(position).unwrap_or(u32::MAX));
            if binding.id != expected {
                self.report(
                    format!("bindings[{position}]"),
                    format!("se esperaba {expected}"),
                );
            }
            if !is_ascii_identifier(&binding.name) {
                self.report(format!("bindings[{position}]"), "nombre no ASCII o vacío");
            }
            if !self.index.is_valid_span(binding.span) {
                self.report(format!("bindings[{position}]"), "span inválido");
            }
            self.bindings.insert(binding.id, binding);
        }
    }

    fn check_scope_table(&mut self) {
        let program = self.program;
        for (position, scope) in program.scopes.iter().enumerate() {
            let expected = ScopeId::new(u32::try_from(position).unwrap_or(u32::MAX));
            if scope.id != expected {
                self.report(
                    format!("scopes[{position}]"),
                    format!("se esperaba {expected}"),
                );
            }
            let parent_ok = match scope.parent_id {
                None => position == 0,
                Some(parent) => position > 0 && parent.index() < scope.id.index(),
            };
            if !parent_ok {
                self.report(format!("scopes[{position}]"), "padre inválido");
            }
        }
    }

    fn node(&mut self, id: NodeId, span: Span, parent: Span, location: &str) {
        let expected = NodeId::new(self.next_node);
        self.next_node = self.next_node.saturating_add(1);
        if id != expected {
            self.report(
                location,
                format!("identidad {id}; el preorden exige {expected}"),
            );
        }
        self.span_inside(span, parent, location);
    }

    fn span_inside(&mut self, span: Span, parent: Span, location: &str) {
        if !self.index.is_valid_span(span) {
            self.report(location, format!("span {span:?} inválido para la fuente"));
        } else if !parent.contains(span) {
            self.report(
                location,
                format!("span {span:?} fuera de su padre {parent:?}"),
            );
        }
    }

    fn block(&mut self, block: &'a Block, parent: Span, parent_scope: Option<ScopeId>) {
        self.node(block.id, block.span, parent, "block");
        let expected_scope = ScopeId::new(self.next_scope);
        self.next_scope = self.next_scope.saturating_add(1);
        if block.scope_id != expected_scope {
            self.report(
                "block",
                format!("ámbito {}; se esperaba {expected_scope}", block.scope_id),
            );
        }
        let program = self.program;
        match program
            .scopes
            .get(usize::try_from(expected_scope.index()).unwrap_or(usize::MAX))
        {
            Some(scope) => {
                if scope.block_id != block.id
                    || scope.span != block.span
                    || scope.parent_id != parent_scope
                {
                    self.report("block", format!("{expected_scope} no describe este bloque"));
                }
            }
            None => self.report("block", format!("{expected_scope} no existe en la tabla")),
        }
        for statement in &block.statements {
            self.statement(statement, block.span, block.scope_id);
        }
    }

    fn statement(&mut self, statement: &'a Statement, parent: Span, scope: ScopeId) {
        match statement {
            Statement::Let(node) => self.let_statement(node, parent, scope),
            Statement::Assign(node) => {
                self.node(node.id, node.span, parent, "assign");
                match &node.target {
                    AssignTarget::Binding(identifier) => self.identifier(identifier, node.span),
                    AssignTarget::Dereference(target) => {
                        self.node(target.id, target.span, node.span, "assign.target");
                        self.identifier(&target.reference, target.span);
                    }
                }
                self.expression(&node.value, node.span);
            }
            Statement::Block(block) => self.block(block, parent, Some(scope)),
            Statement::Print(node) => {
                self.node(node.id, node.span, parent, "print");
                self.string_literal(&node.format, node.span);
                let placeholders = node
                    .pieces
                    .iter()
                    .filter(|piece| matches!(piece, PrintPiece::Argument))
                    .count();
                if placeholders != usize::from(node.argument.is_some()) {
                    self.report("print", "los marcadores `{}` no coinciden con el argumento");
                }
                if let Some(argument) = &node.argument {
                    self.expression(argument, node.span);
                }
            }
            Statement::Expression(node) => {
                self.node(node.id, node.span, parent, "expression_statement");
                if !matches!(node.expression, Expression::PushStr(_)) {
                    self.report(
                        "expression_statement",
                        "solo `push_str` es una instrucción de expresión",
                    );
                }
                self.expression(&node.expression, node.span);
            }
        }
    }

    fn let_statement(&mut self, node: &'a LetStatement, parent: Span, scope: ScopeId) {
        self.node(node.id, node.span, parent, "let");
        self.span_inside(node.name_span, node.span, "let.nameSpan");
        let expected = BindingId::new(self.declared_lets);
        self.declared_lets = self.declared_lets.saturating_add(1);
        if node.binding_id != expected {
            self.report(
                "let",
                format!("binding {}; se esperaba {expected}", node.binding_id),
            );
        }
        match self.bindings.get(&node.binding_id).copied() {
            Some(binding) => {
                let annotation = node
                    .type_annotation
                    .as_ref()
                    .map(|annotation| annotation.type_name);
                let consistent = binding.name == node.name
                    && binding.mutable == node.mutable
                    && binding.declaration_id == node.id
                    && binding.scope_id == scope
                    && binding.span == node.name_span
                    && (annotation.is_none() || annotation == binding.value_type);
                if !consistent {
                    self.report(
                        "let",
                        format!("{} no coincide con su declaración", node.binding_id),
                    );
                }
            }
            None => self.report("let", format!("{} no existe en la tabla", node.binding_id)),
        }
        if let Some(annotation) = &node.type_annotation {
            self.node(
                annotation.id,
                annotation.span,
                node.span,
                "let.typeAnnotation",
            );
        }
        self.expression(&node.initializer, node.span);
    }

    fn identifier(&mut self, identifier: &Identifier, parent: Span) {
        self.node(identifier.id, identifier.span, parent, "identifier");
        if !is_ascii_identifier(&identifier.name) {
            self.report(
                "identifier",
                format!("nombre `{}` inválido", identifier.name),
            );
        }
        if let Some(binding_id) = identifier.binding_id {
            match self.bindings.get(&binding_id) {
                Some(binding) if binding.name == identifier.name => {}
                Some(_) => self.report(
                    "identifier",
                    format!("{binding_id} no se llama `{}`", identifier.name),
                ),
                None => self.report("identifier", format!("{binding_id} no existe")),
            }
        }
    }

    fn string_literal(&mut self, literal: &StringLiteral, parent: Span) {
        self.node(literal.id, literal.span, parent, "string_literal");
    }

    fn expression(&mut self, expression: &Expression, parent: Span) {
        match expression {
            Expression::Integer(node) => {
                self.node(node.id, node.span, parent, "integer");
                if node.value < 0 {
                    self.report(
                        "integer",
                        "los literales enteros del subconjunto no son negativos",
                    );
                }
            }
            Expression::Boolean(node) => self.node(node.id, node.span, parent, "boolean"),
            Expression::StringLiteral(node) => self.string_literal(node, parent),
            Expression::Identifier(node) => self.identifier(node, parent),
            Expression::Binary(node) => {
                self.node(node.id, node.span, parent, "binary");
                self.expression(&node.left, node.span);
                self.expression(&node.right, node.span);
            }
            Expression::StringFrom(node) => {
                self.node(node.id, node.span, parent, "string_from");
                self.string_literal(&node.argument, node.span);
            }
            Expression::Clone(node) => {
                self.node(node.id, node.span, parent, "clone");
                self.identifier(&node.receiver, node.span);
            }
            Expression::Borrow(node) => {
                self.node(node.id, node.span, parent, "borrow");
                self.identifier(&node.target, node.span);
            }
            Expression::Dereference(node) => {
                self.node(node.id, node.span, parent, "dereference");
                self.identifier(&node.reference, node.span);
            }
            Expression::PushStr(node) => {
                self.node(node.id, node.span, parent, "push_str");
                self.identifier(&node.receiver, node.span);
                self.string_literal(&node.argument, node.span);
            }
        }
    }
}

pub fn is_ascii_identifier(name: &str) -> bool {
    let mut bytes = name.bytes();
    let Some(first) = bytes.next() else {
        return false;
    };
    (first.is_ascii_alphabetic() || first == b'_')
        && bytes.all(|byte| byte.is_ascii_alphanumeric() || byte == b'_')
        && name != "_"
}
