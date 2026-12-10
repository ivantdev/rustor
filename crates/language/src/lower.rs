//! Conversión del árbol de `syn` al AST normalizado del contrato, aplicando la allowlist sintáctica.
//!
//! Las reglas son las mismas que aplica el Visitor ANTLR del navegador (`packages/language-web`):
//! 1. una construcción que nunca forma parte del subconjunto se rechaza sin descender en ella;
//! 2. una construcción admitida en otra posición se rechaza según el contexto;
//! 3. una construcción admitida se baja y se analizan todos sus hijos.

use proc_macro2::Span as SourceSpan;
use rustor_contracts::ast::{
    AssignStatement, AssignTarget, BinaryExpression, BinaryOperator, Block, BooleanLiteral,
    BorrowExpression, CloneExpression, DereferenceExpression, DereferenceTarget, Expression,
    ExpressionStatement, Identifier, IntegerLiteral, LetStatement, MainFunction, PrintStatement,
    Program, PushStrExpression, Statement, StringFrom, StringLiteral, TypeAnnotation, TypeName,
};
use rustor_contracts::limits::{LimitExceeded, LimitKind, MAX_NESTING_DEPTH};
use rustor_contracts::subset::{quote_source, subset_diagnostic, SubsetCode};
use rustor_contracts::{BindingId, Diagnostic, NodeId, ScopeId, SourceIndex, Span};
use syn::spanned::Spanned;
use syn::{Attribute, BinOp, Expr, Item, Lit, Pat, Stmt, Type, UnOp};

use crate::format::{parse_print_format, placeholder_count};
use crate::literals::{decode_integer, decode_string, IntegerError};

type Lowered<T> = Result<Option<T>, LimitExceeded>;

const PLACEHOLDER_NODE: NodeId = NodeId::new(0);
const PLACEHOLDER_SCOPE: ScopeId = ScopeId::new(0);
const PLACEHOLDER_BINDING: BindingId = BindingId::new(0);

const PROGRAM_DEPTH: u32 = 1;
const MAIN_DEPTH: u32 = 2;
const BODY_DEPTH: u32 = 3;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum ValueContext {
    LetInitializer,
    AssignValue,
    Operand,
    PrintArgument,
}

enum Classified<'e> {
    Integer(i32),
    Boolean(bool),
    StringLiteral,
    Identifier(&'e syn::Ident),
    Binary(BinaryOperator, &'e Expr, &'e Expr),
    StringFrom(&'e Expr),
    Clone(&'e Expr),
    PushStr(&'e Expr, &'e Expr),
    Borrow(bool, &'e Expr),
    Dereference(&'e Expr),
    Assign(&'e syn::ExprAssign),
    Block(&'e syn::ExprBlock),
    Print(&'e syn::Macro),
    Unsupported(SubsetCode, Option<String>),
}

pub(crate) struct Lowerer<'a> {
    source: &'a str,
    index: &'a SourceIndex,
    pub(crate) diagnostics: Vec<Diagnostic>,
}

impl<'a> Lowerer<'a> {
    pub(crate) fn new(source: &'a str, index: &'a SourceIndex) -> Self {
        Self {
            source,
            index,
            diagnostics: Vec::new(),
        }
    }

    fn span(&self, span: SourceSpan) -> Span {
        self.index
            .byte_range_to_span(span.byte_range())
            .unwrap_or(Span::new(0, 0))
    }

    fn span_of(&self, node: &impl Spanned) -> Span {
        self.span(node.span())
    }

    fn quote(&self, span: Span) -> String {
        self.index
            .span_to_byte_range(span)
            .and_then(|range| self.source.get(range))
            .map(quote_source)
            .unwrap_or_default()
    }

    fn raw_text(&self, span: Span) -> String {
        self.index
            .span_to_byte_range(span)
            .and_then(|range| self.source.get(range))
            .unwrap_or_default()
            .to_owned()
    }

    fn report(&mut self, code: SubsetCode, span: Option<Span>, argument: Option<&str>) {
        self.diagnostics
            .push(subset_diagnostic(code, span, argument));
    }

    fn report_attributes(&mut self, attributes: &[Attribute]) {
        for attribute in attributes {
            let span = self.span_of(attribute);
            self.report(SubsetCode::UnsupportedAttribute, Some(span), None);
        }
    }

    fn enter(depth: u32) -> Result<(), LimitExceeded> {
        if depth > MAX_NESTING_DEPTH {
            Err(LimitExceeded {
                limit: LimitKind::NestingDepth,
                maximum: MAX_NESTING_DEPTH,
            })
        } else {
            Ok(())
        }
    }

    pub(crate) fn lower_file(&mut self, file: &syn::File) -> Lowered<Program> {
        Self::enter(PROGRAM_DEPTH)?;
        self.report_attributes(&file.attrs);
        let mut main = None;
        for item in &file.items {
            match item {
                Item::Fn(function) if main.is_none() && function.sig.ident == "main" => {
                    main = Some(self.lower_main(function)?);
                }
                _ => {
                    let span = self.span_of(item);
                    self.report(SubsetCode::UnsupportedItem, Some(span), None);
                }
            }
        }
        let Some(main) = main else {
            self.report(SubsetCode::MissingMain, None, None);
            return Ok(None);
        };
        Ok(Some(Program {
            id: PLACEHOLDER_NODE,
            span: Span::new(0, self.index.utf16_len()),
            scopes: Vec::new(),
            bindings: Vec::new(),
            main,
        }))
    }

    fn lower_main(&mut self, function: &syn::ItemFn) -> Result<MainFunction, LimitExceeded> {
        Self::enter(MAIN_DEPTH)?;
        self.report_attributes(&function.attrs);
        let signature = &function.sig;
        let plain = matches!(function.vis, syn::Visibility::Inherited)
            && signature.constness.is_none()
            && signature.asyncness.is_none()
            && signature.unsafety.is_none()
            && signature.abi.is_none()
            && signature.generics.lt_token.is_none()
            && signature.generics.params.is_empty()
            && signature.generics.where_clause.is_none()
            && signature.inputs.is_empty()
            && signature.variadic.is_none()
            && matches!(signature.output, syn::ReturnType::Default);
        let name_span = self.span_of(&signature.ident);
        if !plain {
            self.report(SubsetCode::UnsupportedMainSignature, Some(name_span), None);
        }
        let body = self.lower_block(&function.block, BODY_DEPTH)?;
        Ok(MainFunction {
            id: PLACEHOLDER_NODE,
            span: self.span_of(function),
            name_span,
            body,
        })
    }

    fn lower_block(&mut self, block: &syn::Block, depth: u32) -> Result<Block, LimitExceeded> {
        Self::enter(depth)?;
        let statements = self.lower_statements(&block.stmts, depth + 1)?;
        Ok(Block {
            id: PLACEHOLDER_NODE,
            span: self.span_of(block),
            scope_id: PLACEHOLDER_SCOPE,
            statements,
        })
    }

    fn lower_statements(
        &mut self,
        statements: &[Stmt],
        depth: u32,
    ) -> Result<Vec<Statement>, LimitExceeded> {
        let mut lowered = Vec::new();
        let last = statements.len().saturating_sub(1);
        for (position, statement) in statements.iter().enumerate() {
            let result = match statement {
                Stmt::Local(local) => self.lower_let(local, depth)?.map(Statement::Let),
                Stmt::Item(item) => {
                    let span = self.span_of(item);
                    self.report(SubsetCode::UnsupportedItem, Some(span), None);
                    None
                }
                Stmt::Macro(statement_macro) => {
                    Self::enter(depth)?;
                    self.report_attributes(&statement_macro.attrs);
                    let macro_span = self.span_of(&statement_macro.mac);
                    let span = statement_macro
                        .semi_token
                        .as_ref()
                        .map_or(macro_span, |semi| macro_span.cover(self.span_of(semi)));
                    self.lower_macro_statement(&statement_macro.mac, span, depth)?
                }
                Stmt::Expr(Expr::Verbatim(tokens), Some(_)) if tokens.is_empty() => None,
                Stmt::Expr(expression, semi) => {
                    let is_tail = semi.is_none() && position == last;
                    let semi_span = semi.as_ref().map(|token| self.span_of(token));
                    self.lower_expression_statement(expression, semi_span, is_tail, depth)?
                }
            };
            lowered.extend(result);
        }
        Ok(lowered)
    }

    fn lower_let(&mut self, local: &syn::Local, depth: u32) -> Lowered<LetStatement> {
        Self::enter(depth)?;
        self.report_attributes(&local.attrs);
        let span = self.span_of(local);
        let (pattern, annotated_type) = match &local.pat {
            Pat::Type(typed) => (typed.pat.as_ref(), Some(typed.ty.as_ref())),
            other => (other, None),
        };
        let binding = match pattern {
            Pat::Ident(ident) if ident.by_ref.is_none() && ident.subpat.is_none() => {
                let name = ident.ident.to_string();
                let name_span = self.span_of(&ident.ident);
                self.check_identifier(&name, name_span);
                Some((name, name_span, ident.mutability.is_some()))
            }
            other => {
                let pattern_span = self.span_of(other);
                self.report(SubsetCode::UnsupportedPattern, Some(pattern_span), None);
                None
            }
        };
        let type_annotation = match annotated_type {
            Some(annotated) => Some(self.lower_type(annotated, depth + 1)?),
            None => None,
        };
        let initializer = match &local.init {
            None => {
                self.report(SubsetCode::DeferredInitialization, Some(span), None);
                None
            }
            Some(init) if init.diverge.is_some() => {
                self.report(SubsetCode::UnsupportedLetElse, Some(span), None);
                None
            }
            Some(init) => self.lower_value(&init.expr, ValueContext::LetInitializer, depth + 1)?,
        };
        let (Some((name, name_span, mutable)), Some(initializer)) = (binding, initializer) else {
            return Ok(None);
        };
        let type_annotation = match type_annotation {
            Some(Some(annotation)) => Some(annotation),
            Some(None) => return Ok(None),
            None => None,
        };
        Ok(Some(LetStatement {
            id: PLACEHOLDER_NODE,
            span,
            binding_id: PLACEHOLDER_BINDING,
            name,
            name_span,
            mutable,
            type_annotation,
            initializer,
        }))
    }

    fn lower_type(&mut self, annotated: &Type, depth: u32) -> Lowered<TypeAnnotation> {
        Self::enter(depth)?;
        let span = self.span_of(annotated);
        let type_name = match annotated {
            Type::Path(path) if path.qself.is_none() => base_type(&path.path),
            Type::Reference(reference) if reference.lifetime.is_none() => {
                match reference.elem.as_ref() {
                    Type::Path(path) if path.qself.is_none() => base_type(&path.path)
                        .and_then(|base| base.reference_to(reference.mutability.is_some())),
                    _ => None,
                }
            }
            _ => None,
        };
        let Some(type_name) = type_name else {
            let text = self.quote(span);
            self.report(SubsetCode::UnsupportedType, Some(span), Some(&text));
            return Ok(None);
        };
        Ok(Some(TypeAnnotation {
            id: PLACEHOLDER_NODE,
            span,
            type_name,
        }))
    }

    fn lower_expression_statement(
        &mut self,
        expression: &Expr,
        semi: Option<Span>,
        is_tail: bool,
        depth: u32,
    ) -> Lowered<Statement> {
        Self::enter(depth)?;
        let (inner, outer_span) = self.strip_parentheses(expression);
        let span = semi.map_or(outer_span, |semi| outer_span.cover(semi));
        match self.classify(inner) {
            Classified::Unsupported(code, argument) => {
                self.report(code, Some(outer_span), argument.as_deref());
                Ok(None)
            }
            Classified::Assign(assign) => self.lower_assign(assign, span, depth),
            Classified::Block(block) => Ok(Some(Statement::Block(
                self.lower_block(&block.block, depth)?,
            ))),
            Classified::Print(mac) => self.lower_macro_statement(mac, span, depth),
            Classified::PushStr(receiver, argument) => {
                let Some(push) = self.lower_push_str(receiver, argument, outer_span, depth + 1)?
                else {
                    return Ok(None);
                };
                Ok(Some(Statement::Expression(ExpressionStatement {
                    id: PLACEHOLDER_NODE,
                    span,
                    expression: Expression::PushStr(push),
                })))
            }
            _ => {
                let code = if is_tail {
                    SubsetCode::UnsupportedTailExpression
                } else {
                    SubsetCode::UnsupportedExpressionStatement
                };
                self.report(code, Some(outer_span), None);
                Ok(None)
            }
        }
    }

    fn lower_macro_statement(
        &mut self,
        mac: &syn::Macro,
        span: Span,
        depth: u32,
    ) -> Lowered<Statement> {
        if let Some((code, argument)) = self.classify_macro(mac) {
            let macro_span = self.span_of(mac);
            self.report(code, Some(macro_span), argument.as_deref());
            return Ok(None);
        }
        Ok(self.lower_print(mac, span, depth)?.map(Statement::Print))
    }

    fn lower_print(&mut self, mac: &syn::Macro, span: Span, depth: u32) -> Lowered<PrintStatement> {
        let macro_span = self.span_of(mac);
        let Some((literal, argument)) = split_print_arguments(mac.tokens.clone()) else {
            self.report(SubsetCode::UnsupportedPrintFormat, Some(macro_span), None);
            return Ok(None);
        };
        let Lit::Str(format_token) = &literal else {
            self.report(SubsetCode::UnsupportedPrintFormat, Some(macro_span), None);
            return Ok(None);
        };
        let format_span = self.span_of(format_token);
        let Some(format_value) = self.decode_string_token(format_span) else {
            self.report_invalid_string(format_span);
            return Ok(None);
        };
        let Some(pieces) = parse_print_format(&format_value) else {
            self.report(SubsetCode::UnsupportedPrintFormat, Some(macro_span), None);
            return Ok(None);
        };
        if placeholder_count(&pieces) != usize::from(argument.is_some()) {
            self.report(SubsetCode::UnsupportedPrintFormat, Some(macro_span), None);
            return Ok(None);
        }
        Self::enter(depth + 1)?;
        let format = StringLiteral {
            id: PLACEHOLDER_NODE,
            span: format_span,
            value: format_value,
        };
        let argument = match &argument {
            Some(expression) => {
                match self.lower_value(expression, ValueContext::PrintArgument, depth + 1)? {
                    Some(lowered) => Some(lowered),
                    None => return Ok(None),
                }
            }
            None => None,
        };
        Ok(Some(PrintStatement {
            id: PLACEHOLDER_NODE,
            span,
            format,
            pieces,
            argument,
        }))
    }

    fn lower_assign(
        &mut self,
        assign: &syn::ExprAssign,
        span: Span,
        depth: u32,
    ) -> Lowered<Statement> {
        let target = self.lower_assign_target(&assign.left, depth + 1)?;
        let value = self.lower_value(&assign.right, ValueContext::AssignValue, depth + 1)?;
        let (Some(target), Some(value)) = (target, value) else {
            return Ok(None);
        };
        Ok(Some(Statement::Assign(AssignStatement {
            id: PLACEHOLDER_NODE,
            span,
            target,
            value,
        })))
    }

    fn lower_assign_target(&mut self, target: &Expr, depth: u32) -> Lowered<AssignTarget> {
        Self::enter(depth)?;
        let (inner, outer_span) = self.strip_parentheses(target);
        match inner {
            Expr::Path(path) => {
                if let Some(ident) = single_identifier(path) {
                    return Ok(Some(AssignTarget::Binding(
                        self.identifier(ident, outer_span),
                    )));
                }
            }
            Expr::Unary(unary) if matches!(unary.op, UnOp::Deref(_)) => {
                let (operand, operand_span) = self.strip_parentheses(&unary.expr);
                if let Expr::Path(path) = operand {
                    if let Some(ident) = single_identifier(path) {
                        Self::enter(depth + 1)?;
                        let reference = self.identifier(ident, operand_span);
                        return Ok(Some(AssignTarget::Dereference(DereferenceTarget {
                            id: PLACEHOLDER_NODE,
                            span: outer_span,
                            reference,
                        })));
                    }
                }
            }
            _ => {}
        }
        let text = self.quote(outer_span);
        self.report(
            SubsetCode::UnsupportedAssignmentTarget,
            Some(outer_span),
            Some(&text),
        );
        Ok(None)
    }

    fn lower_value(
        &mut self,
        expression: &Expr,
        context: ValueContext,
        depth: u32,
    ) -> Lowered<Expression> {
        Self::enter(depth)?;
        let (inner, span) = self.strip_parentheses(expression);
        let classified = self.classify(inner);
        if let Classified::Unsupported(code, argument) = &classified {
            self.report(*code, Some(span), argument.as_deref());
            return Ok(None);
        }
        if let Some((code, argument)) = self.inadmissible(&classified, context, span) {
            self.report(code, Some(span), argument.as_deref());
            return Ok(None);
        }
        let lowered = match classified {
            Classified::Integer(value) => Some(Expression::Integer(IntegerLiteral {
                id: PLACEHOLDER_NODE,
                span,
                value,
            })),
            Classified::Boolean(value) => Some(Expression::Boolean(BooleanLiteral {
                id: PLACEHOLDER_NODE,
                span,
                value,
            })),
            Classified::Identifier(ident) => {
                Some(Expression::Identifier(self.identifier(ident, span)))
            }
            Classified::Binary(operator, left, right) => {
                let left = self.lower_value(left, ValueContext::Operand, depth + 1)?;
                let right = self.lower_value(right, ValueContext::Operand, depth + 1)?;
                match (left, right) {
                    (Some(left), Some(right)) => Some(Expression::Binary(BinaryExpression {
                        id: PLACEHOLDER_NODE,
                        span,
                        operator,
                        left: Box::new(left),
                        right: Box::new(right),
                    })),
                    _ => None,
                }
            }
            Classified::StringFrom(argument) => self
                .lower_string_argument(argument, depth + 1)?
                .map(|argument| {
                    Expression::StringFrom(StringFrom {
                        id: PLACEHOLDER_NODE,
                        span,
                        argument,
                    })
                }),
            Classified::Clone(receiver) => {
                self.lower_receiver(receiver, depth + 1)?.map(|receiver| {
                    Expression::Clone(CloneExpression {
                        id: PLACEHOLDER_NODE,
                        span,
                        receiver,
                    })
                })
            }
            Classified::Borrow(mutable, operand) => {
                self.lower_borrow(mutable, operand, span, depth)?
            }
            Classified::Dereference(operand) => {
                let (inner_operand, operand_span) = self.strip_parentheses(operand);
                match inner_operand {
                    Expr::Path(path) if single_identifier(path).is_some() => {
                        Self::enter(depth + 1)?;
                        single_identifier(path).map(|ident| {
                            Expression::Dereference(DereferenceExpression {
                                id: PLACEHOLDER_NODE,
                                span,
                                reference: self.identifier(ident, operand_span),
                            })
                        })
                    }
                    _ => {
                        let text = self.quote(span);
                        self.report(SubsetCode::UnsupportedDereference, Some(span), Some(&text));
                        None
                    }
                }
            }
            Classified::StringLiteral
            | Classified::PushStr(..)
            | Classified::Assign(_)
            | Classified::Block(_)
            | Classified::Print(_)
            | Classified::Unsupported(..) => None,
        };
        Ok(lowered)
    }

    fn inadmissible(
        &self,
        classified: &Classified<'_>,
        context: ValueContext,
        span: Span,
    ) -> Option<(SubsetCode, Option<String>)> {
        let admitted = match classified {
            Classified::Integer(_)
            | Classified::Boolean(_)
            | Classified::Identifier(_)
            | Classified::Binary(..)
            | Classified::Dereference(_) => true,
            Classified::StringFrom(_) | Classified::Clone(_) => {
                context != ValueContext::PrintArgument
            }
            Classified::Borrow(..) => context == ValueContext::LetInitializer,
            _ => false,
        };
        if admitted {
            return None;
        }
        if context == ValueContext::PrintArgument {
            return Some((SubsetCode::UnsupportedPrintArgument, Some(self.quote(span))));
        }
        let construct =
            |name: &str| Some((SubsetCode::UnsupportedExpression, Some(name.to_owned())));
        match classified {
            Classified::StringLiteral => Some((SubsetCode::UnsupportedStringLiteral, None)),
            Classified::Borrow(..) => Some((SubsetCode::UnsupportedBorrow, Some(self.quote(span)))),
            Classified::PushStr(..) => construct("`.push_str(...)` como valor"),
            Classified::Assign(_) => construct("asignación como valor"),
            Classified::Block(_) => construct("bloque como valor"),
            Classified::Print(_) => construct("`println!` como valor"),
            _ => None,
        }
    }

    fn lower_borrow(
        &mut self,
        mutable: bool,
        operand: &Expr,
        span: Span,
        depth: u32,
    ) -> Lowered<Expression> {
        let (inner, operand_span) = self.strip_parentheses(operand);
        match inner {
            Expr::Reference(_) => {
                self.report(SubsetCode::UnsupportedReferenceChain, Some(span), None);
                Ok(None)
            }
            Expr::Path(path) if single_identifier(path).is_some() => {
                Self::enter(depth + 1)?;
                Ok(single_identifier(path).map(|ident| {
                    Expression::Borrow(BorrowExpression {
                        id: PLACEHOLDER_NODE,
                        span,
                        mutable,
                        target: self.identifier(ident, operand_span),
                    })
                }))
            }
            _ => {
                let text = self.quote(span);
                self.report(SubsetCode::UnsupportedBorrow, Some(span), Some(&text));
                Ok(None)
            }
        }
    }

    fn lower_push_str(
        &mut self,
        receiver: &Expr,
        argument: &Expr,
        span: Span,
        depth: u32,
    ) -> Lowered<PushStrExpression> {
        Self::enter(depth)?;
        let receiver = self.lower_receiver(receiver, depth + 1)?;
        let argument = self.lower_string_argument(argument, depth + 1)?;
        let (Some(receiver), Some(argument)) = (receiver, argument) else {
            return Ok(None);
        };
        Ok(Some(PushStrExpression {
            id: PLACEHOLDER_NODE,
            span,
            receiver,
            argument,
        }))
    }

    fn lower_receiver(&mut self, receiver: &Expr, depth: u32) -> Lowered<Identifier> {
        Self::enter(depth)?;
        let (inner, span) = self.strip_parentheses(receiver);
        let Expr::Path(path) = inner else {
            return Ok(None);
        };
        if let Some(ident) = single_identifier(path) {
            return Ok(Some(self.identifier(ident, span)));
        }
        let text = self.quote(span);
        self.report(SubsetCode::UnsupportedPath, Some(span), Some(&text));
        Ok(None)
    }

    fn lower_string_argument(&mut self, argument: &Expr, depth: u32) -> Lowered<StringLiteral> {
        Self::enter(depth)?;
        let (inner, span) = self.strip_parentheses(argument);
        if let Expr::Lit(syn::ExprLit {
            lit: Lit::Str(token),
            ..
        }) = inner
        {
            let token_span = self.span_of(token);
            if let Some(value) = self.decode_string_token(token_span) {
                return Ok(Some(StringLiteral {
                    id: PLACEHOLDER_NODE,
                    span,
                    value,
                }));
            }
            self.report_invalid_string(span);
            return Ok(None);
        }
        let text = self.quote(span);
        self.report(
            SubsetCode::UnsupportedStringArgument,
            Some(span),
            Some(&text),
        );
        Ok(None)
    }

    fn decode_string_token(&self, span: Span) -> Option<String> {
        decode_string(&self.raw_text(span)).ok()
    }

    fn report_invalid_string(&mut self, span: Span) {
        self.report(
            SubsetCode::UnsupportedLiteral,
            Some(span),
            Some("de cadena con escapes no válidos"),
        );
    }

    fn identifier(&mut self, ident: &syn::Ident, span: Span) -> Identifier {
        let name = ident.to_string();
        let name_span = self.span_of(ident);
        self.check_identifier(&name, name_span);
        Identifier {
            id: PLACEHOLDER_NODE,
            span,
            name,
            binding_id: None,
        }
    }

    fn check_identifier(&mut self, name: &str, span: Span) {
        if name.starts_with("r#") {
            self.report(SubsetCode::RawIdentifier, Some(span), Some(name));
        } else if !name.is_ascii() {
            self.report(SubsetCode::NonAsciiIdentifier, Some(span), Some(name));
        }
    }

    fn strip_parentheses<'e>(&mut self, expression: &'e Expr) -> (&'e Expr, Span) {
        let outer = self.span_of(expression);
        let mut current = expression;
        loop {
            self.report_attributes(expression_attributes(current));
            match current {
                Expr::Paren(paren) => current = &paren.expr,
                Expr::Group(group) => current = &group.expr,
                _ => return (current, outer),
            }
        }
    }

    fn classify<'e>(&self, expression: &'e Expr) -> Classified<'e> {
        let construct = |name: &str| {
            Classified::Unsupported(SubsetCode::UnsupportedExpression, Some(name.to_owned()))
        };
        let span = self.span_of(expression);
        match expression {
            Expr::Lit(literal) => self.classify_literal(&literal.lit),
            Expr::Path(path) => match single_identifier(path) {
                Some(ident) => Classified::Identifier(ident),
                None => {
                    Classified::Unsupported(SubsetCode::UnsupportedPath, Some(self.quote(span)))
                }
            },
            Expr::Binary(binary) => match binary.op {
                BinOp::Add(_) => {
                    Classified::Binary(BinaryOperator::Add, &binary.left, &binary.right)
                }
                BinOp::Sub(_) => {
                    Classified::Binary(BinaryOperator::Subtract, &binary.left, &binary.right)
                }
                BinOp::Mul(_) => {
                    Classified::Binary(BinaryOperator::Multiply, &binary.left, &binary.right)
                }
                _ => {
                    let operator = self.raw_text(self.span_of(&binary.op));
                    Classified::Unsupported(SubsetCode::UnsupportedOperator, Some(operator))
                }
            },
            Expr::Unary(unary) => match unary.op {
                UnOp::Deref(_) => Classified::Dereference(&unary.expr),
                UnOp::Neg(_) => {
                    Classified::Unsupported(SubsetCode::UnsupportedOperator, Some("-".to_owned()))
                }
                UnOp::Not(_) => {
                    Classified::Unsupported(SubsetCode::UnsupportedOperator, Some("!".to_owned()))
                }
                _ => construct("desconocida"),
            },
            Expr::Call(call) => self.classify_call(call, span),
            Expr::MethodCall(call) => classify_method(call),
            Expr::Reference(reference) => {
                Classified::Borrow(reference.mutability.is_some(), &reference.expr)
            }
            Expr::Assign(assign) => Classified::Assign(assign),
            Expr::Block(block) if block.label.is_some() => construct("bloque etiquetado"),
            Expr::Block(block) => Classified::Block(block),
            Expr::Macro(mac) => match self.classify_macro(&mac.mac) {
                Some((code, argument)) => Classified::Unsupported(code, argument),
                None => Classified::Print(&mac.mac),
            },
            Expr::ForLoop(_) => construct("`for`"),
            Expr::While(_) => construct("`while`"),
            Expr::Loop(_) => construct("`loop`"),
            Expr::If(_) => construct("`if`"),
            Expr::Match(_) => construct("`match`"),
            Expr::Closure(_) => construct("closure `|x| ...`"),
            Expr::Return(_) => construct("`return`"),
            Expr::Break(_) => construct("`break`"),
            Expr::Continue(_) => construct("`continue`"),
            Expr::Cast(_) => construct("`as`"),
            Expr::Index(_) => construct("de indexación `x[i]`"),
            Expr::Field(_) => construct("de acceso a campo `x.campo`"),
            Expr::Tuple(_) => construct("de tupla `(a, b)`"),
            Expr::Array(_) | Expr::Repeat(_) => construct("de arreglo `[...]`"),
            Expr::Struct(_) => construct("de estructura `Tipo { ... }`"),
            Expr::Range(_) => construct("de rango `..`"),
            Expr::Try(_) => construct("`?`"),
            Expr::Await(_) => construct("`.await`"),
            Expr::Async(_) => construct("`async`"),
            Expr::Unsafe(_) => construct("`unsafe`"),
            Expr::Const(_) => construct("bloque `const`"),
            Expr::TryBlock(_) => construct("`try`"),
            Expr::Yield(_) => construct("`yield`"),
            Expr::Let(_) => construct("`let` como expresión"),
            Expr::Infer(_) => construct("`_`"),
            Expr::RawAddr(_) => construct("`&raw`"),
            _ => construct("desconocida"),
        }
    }

    fn classify_literal(&self, literal: &Lit) -> Classified<'static> {
        let literal_kind = |kind: &str| {
            Classified::Unsupported(SubsetCode::UnsupportedLiteral, Some(kind.to_owned()))
        };
        let span = self.span_of(literal);
        match literal {
            Lit::Bool(boolean) => Classified::Boolean(boolean.value),
            Lit::Int(_) => {
                let text = self.raw_text(span);
                match decode_integer(&text) {
                    Ok(value) => Classified::Integer(value),
                    Err(IntegerError::OutOfRange) => Classified::Unsupported(
                        SubsetCode::IntegerOutOfRange,
                        Some(quote_source(&text)),
                    ),
                    Err(IntegerError::Suffix(suffix)) => {
                        literal_kind(&format!("enteros con sufijo `{suffix}`"))
                    }
                    Err(IntegerError::Malformed) => literal_kind("enteros mal formados"),
                }
            }
            Lit::Str(_) => match self.decode_string_token(span) {
                Some(_) => Classified::StringLiteral,
                None => literal_kind("de cadena con escapes no válidos"),
            },
            Lit::Float(_) => literal_kind("de punto flotante"),
            Lit::Char(_) => literal_kind("de carácter"),
            Lit::Byte(_) => literal_kind("de byte"),
            Lit::ByteStr(_) => literal_kind("de cadena de bytes"),
            Lit::CStr(_) => literal_kind("de cadena C"),
            _ => literal_kind("no reconocidos"),
        }
    }

    fn classify_call<'e>(&self, call: &'e syn::ExprCall, span: Span) -> Classified<'e> {
        let is_string_from = match call.func.as_ref() {
            Expr::Path(path) => is_string_from_path(path),
            _ => false,
        };
        if is_string_from && call.args.len() == 1 {
            if let Some(argument) = call.args.first() {
                return Classified::StringFrom(argument);
            }
        }
        Classified::Unsupported(SubsetCode::UnsupportedCall, Some(self.quote(span)))
    }

    fn classify_macro(&self, mac: &syn::Macro) -> Option<(SubsetCode, Option<String>)> {
        let is_println =
            mac.path.leading_colon.is_none()
                && mac.path.segments.len() == 1
                && mac.path.segments.first().is_some_and(|segment| {
                    segment.ident == "println" && segment.arguments.is_none()
                });
        if !is_println {
            let path_text = self.quote(self.span_of(&mac.path));
            return Some((SubsetCode::UnsupportedMacro, Some(path_text)));
        }
        if !matches!(mac.delimiter, syn::MacroDelimiter::Paren(_)) {
            return Some((SubsetCode::UnsupportedPrintFormat, None));
        }
        None
    }
}

fn classify_method(call: &syn::ExprMethodCall) -> Classified<'_> {
    let name = call.method.to_string();
    let receiver_is_path = {
        let mut receiver = call.receiver.as_ref();
        while let Expr::Paren(paren) = receiver {
            receiver = &paren.expr;
        }
        matches!(receiver, Expr::Path(_))
    };
    let plain = call.turbofish.is_none() && receiver_is_path;
    match name.as_str() {
        "clone" if plain && call.args.is_empty() => Classified::Clone(&call.receiver),
        "push_str" if plain && call.args.len() == 1 => match call.args.first() {
            Some(argument) => Classified::PushStr(&call.receiver, argument),
            None => Classified::Unsupported(SubsetCode::UnsupportedMethod, Some(name)),
        },
        _ => Classified::Unsupported(SubsetCode::UnsupportedMethod, Some(name)),
    }
}

fn base_type(path: &syn::Path) -> Option<TypeName> {
    if path.leading_colon.is_some() || path.segments.len() != 1 {
        return None;
    }
    let segment = path.segments.first()?;
    if !segment.arguments.is_none() {
        return None;
    }
    match segment.ident.to_string().as_str() {
        "i32" => Some(TypeName::I32),
        "bool" => Some(TypeName::Bool),
        "String" => Some(TypeName::String),
        _ => None,
    }
}

const PATH_KEYWORDS: [&str; 4] = ["self", "Self", "super", "crate"];

fn single_identifier(path: &syn::ExprPath) -> Option<&syn::Ident> {
    if path.qself.is_some() || path.path.leading_colon.is_some() || path.path.segments.len() != 1 {
        return None;
    }
    let segment = path.path.segments.first()?;
    if !segment.arguments.is_none() || PATH_KEYWORDS.iter().any(|keyword| segment.ident == keyword)
    {
        return None;
    }
    Some(&segment.ident)
}

fn is_string_from_path(path: &syn::ExprPath) -> bool {
    let segments: Vec<String> = path
        .path
        .segments
        .iter()
        .filter(|segment| segment.arguments.is_none())
        .map(|segment| segment.ident.to_string())
        .collect();
    path.qself.is_none()
        && path.path.leading_colon.is_none()
        && path.path.segments.len() == 2
        && segments == ["String", "from"]
}

fn split_print_arguments(tokens: proc_macro2::TokenStream) -> Option<(Lit, Option<Expr>)> {
    use syn::parse::{ParseStream, Parser};
    let parser = |input: ParseStream<'_>| -> syn::Result<(Lit, Option<Expr>)> {
        let literal: Lit = input.parse()?;
        if input.is_empty() {
            return Ok((literal, None));
        }
        input.parse::<syn::Token![,]>()?;
        if input.is_empty() {
            return Ok((literal, None));
        }
        let argument: Expr = input.parse()?;
        if !input.is_empty() {
            input.parse::<syn::Token![,]>()?;
        }
        if !input.is_empty() {
            return Err(input.error("argumentos adicionales"));
        }
        Ok((literal, Some(argument)))
    };
    parser.parse2(tokens).ok()
}

fn expression_attributes(expression: &Expr) -> &[Attribute] {
    match expression {
        Expr::Array(node) => &node.attrs,
        Expr::Assign(node) => &node.attrs,
        Expr::Async(node) => &node.attrs,
        Expr::Await(node) => &node.attrs,
        Expr::Binary(node) => &node.attrs,
        Expr::Block(node) => &node.attrs,
        Expr::Break(node) => &node.attrs,
        Expr::Call(node) => &node.attrs,
        Expr::Cast(node) => &node.attrs,
        Expr::Closure(node) => &node.attrs,
        Expr::Const(node) => &node.attrs,
        Expr::Continue(node) => &node.attrs,
        Expr::Field(node) => &node.attrs,
        Expr::ForLoop(node) => &node.attrs,
        Expr::Group(node) => &node.attrs,
        Expr::If(node) => &node.attrs,
        Expr::Index(node) => &node.attrs,
        Expr::Infer(node) => &node.attrs,
        Expr::Let(node) => &node.attrs,
        Expr::Lit(node) => &node.attrs,
        Expr::Loop(node) => &node.attrs,
        Expr::Macro(node) => &node.attrs,
        Expr::Match(node) => &node.attrs,
        Expr::MethodCall(node) => &node.attrs,
        Expr::Paren(node) => &node.attrs,
        Expr::Path(node) => &node.attrs,
        Expr::Range(node) => &node.attrs,
        Expr::RawAddr(node) => &node.attrs,
        Expr::Reference(node) => &node.attrs,
        Expr::Repeat(node) => &node.attrs,
        Expr::Return(node) => &node.attrs,
        Expr::Struct(node) => &node.attrs,
        Expr::Try(node) => &node.attrs,
        Expr::TryBlock(node) => &node.attrs,
        Expr::Tuple(node) => &node.attrs,
        Expr::Unary(node) => &node.attrs,
        Expr::Unsafe(node) => &node.attrs,
        Expr::While(node) => &node.attrs,
        Expr::Yield(node) => &node.attrs,
        _ => &[],
    }
}
