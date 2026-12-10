use std::collections::HashMap;

use rustor_contracts::ast::{AssignTarget, Expression, Identifier, Statement};
use rustor_contracts::NodeId;

pub(super) fn collect(statements: &[Statement]) -> HashMap<String, NodeId> {
    let mut last = HashMap::new();
    collect_statements(statements, &mut last);
    last
}

fn collect_statements(statements: &[Statement], last: &mut HashMap<String, NodeId>) {
    for statement in statements {
        match statement {
            Statement::Let(node) => collect_expression(&node.initializer, node.id, last),
            Statement::Assign(node) => {
                collect_expression(&node.value, node.id, last);
                if let AssignTarget::Dereference(target) = &node.target {
                    record(&target.reference, node.id, last);
                }
            }
            Statement::Block(block) => collect_statements(&block.statements, last),
            Statement::Print(node) => {
                if let Some(argument) = &node.argument {
                    collect_expression(argument, node.id, last);
                }
            }
            Statement::Expression(node) => collect_expression(&node.expression, node.id, last),
        }
    }
}

fn collect_expression(
    expression: &Expression,
    statement: NodeId,
    last: &mut HashMap<String, NodeId>,
) {
    match expression {
        Expression::Identifier(identifier) => record(identifier, statement, last),
        Expression::Clone(node) => record(&node.receiver, statement, last),
        Expression::Dereference(node) => record(&node.reference, statement, last),
        Expression::Borrow(node) => record(&node.target, statement, last),
        Expression::Binary(node) => {
            collect_expression(&node.left, statement, last);
            collect_expression(&node.right, statement, last);
        }
        Expression::PushStr(node) => record(&node.receiver, statement, last),
        Expression::StringFrom(_)
        | Expression::Integer(_)
        | Expression::Boolean(_)
        | Expression::StringLiteral(_) => {}
    }
}

fn record(identifier: &Identifier, statement: NodeId, last: &mut HashMap<String, NodeId>) {
    if let Some(id) = identifier.binding_id {
        last.insert(id.to_string(), statement);
    }
}
