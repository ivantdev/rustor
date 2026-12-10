use std::collections::HashMap;

use rustor_contracts::ast::{
    AssignmentTargetKind, Expression, ExpressionKind, Statement, StatementKind,
};

pub(super) fn collect(statements: &[Statement]) -> HashMap<&str, &str> {
    let mut last = HashMap::new();
    collect_statements(statements, &mut last);
    last
}

fn collect_statements<'a>(statements: &'a [Statement], last: &mut HashMap<&'a str, &'a str>) {
    for statement in statements {
        let id = statement.id.as_str();
        match &statement.kind {
            StatementKind::Let { initializer, .. } => collect_expression(initializer, id, last),
            StatementKind::Assign { target, value } => {
                collect_expression(value, id, last);
                if let AssignmentTargetKind::Dereference {
                    reference_binding_id,
                } = &target.kind
                {
                    last.insert(reference_binding_id, id);
                }
            }
            StatementKind::Block { body, .. } => collect_statements(body, last),
            StatementKind::Print { format, argument } => {
                collect_expression(format, id, last);
                if let Some(argument) = argument {
                    collect_expression(argument, id, last);
                }
            }
            StatementKind::Expression { expression } => collect_expression(expression, id, last),
        }
    }
}

fn collect_expression<'a>(
    expression: &'a Expression,
    statement: &'a str,
    last: &mut HashMap<&'a str, &'a str>,
) {
    use ExpressionKind::*;
    match &expression.kind {
        Identifier { binding_id } | Clone { binding_id } => {
            last.insert(binding_id, statement);
        }
        Dereference {
            reference_binding_id,
        } => {
            last.insert(reference_binding_id, statement);
        }
        Borrow {
            target_binding_id, ..
        } => {
            last.insert(target_binding_id, statement);
        }
        Binary { left, right, .. } => {
            collect_expression(left, statement, last);
            collect_expression(right, statement, last);
        }
        PushStr {
            binding_id,
            argument,
        } => {
            last.insert(binding_id, statement);
            collect_expression(argument, statement, last);
        }
        StringFrom { argument } => collect_expression(argument, statement, last),
        Integer { .. } | Boolean { .. } | StringLiteral { .. } => {}
    }
}
