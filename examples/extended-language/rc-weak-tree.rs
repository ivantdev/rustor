use std::cell::RefCell;
use std::rc::{Rc, Weak};
type NodeRef = Rc<RefCell<Node>>;
#[derive(Debug)]
struct Node {
    value: String,
    parent: Weak<RefCell<Node>>,
    children: Vec<NodeRef>,
}
impl Node {
    fn new(value: &str) -> NodeRef {
        Rc::new(RefCell::new(Self {
            value: value.to_string(),
            parent: Weak::new(),
            children: Vec::new(),
        }))
    }
    fn add_child(parent: &NodeRef, value: &str) -> NodeRef {
        let child = Self::new(value);
        child.borrow_mut().parent = Rc::downgrade(parent);
        parent.borrow_mut().children.push(Rc::clone(&child));
        child
    }
    fn get_parent(&self) -> Option<NodeRef> { self.parent.upgrade() }
    fn get_child(&self, index: usize) -> Option<NodeRef> { self.children.get(index).cloned() }
    fn set_value(&mut self, value: &str) { self.value = value.to_string(); }
    fn print_tree(&self, depth: usize) {
        println!("{}{}", "    ".repeat(depth), self.value);
        for child in &self.children { child.borrow().print_tree(depth + 1); }
    }
}
fn main() {
    let root = Node::new("A");
    let b = Node::add_child(&root, "B");
    let c = Node::add_child(&root, "C");
    let d = Node::add_child(&b, "D");
    let _e = Node::add_child(&b, "E");
    let _f = Node::add_child(&c, "F");
    println!("Original tree:");
    root.borrow().print_tree(0);
    if let Some(parent) = d.borrow().get_parent() { println!("\nParent of D: {}", parent.borrow().value); }
    if let Some(child) = root.borrow().get_child(0) { println!("First child of A: {}", child.borrow().value); }
    b.borrow_mut().set_value("B modified");
    println!("\nModified tree:");
    root.borrow().print_tree(0);
    let another_b = root.borrow().get_child(0).unwrap();
    println!("\nSame node: {}", Rc::ptr_eq(&b, &another_b));
    println!("Strong references to B: {}", Rc::strong_count(&b));
    println!("Weak references to B: {}", Rc::weak_count(&b));
    drop(root);
    println!("\nB still exists: {}", b.borrow().value);
    println!("B has a parent: {}", b.borrow().get_parent().is_some());
}
