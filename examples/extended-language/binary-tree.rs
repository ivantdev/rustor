#[derive(Debug)]
struct Node {
    value: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

impl Node {
    fn new(value: i32) -> Self {
        Self {
            value,
            left: None,
            right: None,
        }
    }

    fn insert(&mut self, value: i32) {
        let child = if value < self.value {
            &mut self.left
        } else {
            &mut self.right
        };

        match child {
            Some(node) => node.insert(value),
            None => *child = Some(Box::new(Node::new(value))),
        }
    }

    fn search(&self, value: i32) -> bool {
        if value == self.value {
            return true;
        }

        let child = if value < self.value {
            &self.left
        } else {
            &self.right
        };

        match child {
            Some(node) => node.search(value),
            None => false,
        }
    }

    fn inorder(&self) {
        if let Some(left) = &self.left {
            left.inorder();
        }

        print!("{} ", self.value);

        if let Some(right) = &self.right {
            right.inorder();
        }
    }
}

fn main() {
    let mut root = Node::new(8);

    for value in [3, 10, 1, 6, 9, 14] {
        root.insert(value);
    }

    root.inorder();
    println!();

    println!("Found 6: {}", root.search(6));
    println!("Found 7: {}", root.search(7));
}
