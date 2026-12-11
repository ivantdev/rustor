struct Counter {
    value: i32,
    label: String,
}

impl Counter {
    fn new(label: String) -> Self {
        Self { value: 0, label }
    }

    fn add(&mut self, amount: i32) {
        self.value += amount;
    }
}

fn main() {
    let mut visits = Counter::new(String::from("visitas"));
    visits.add(4);
    visits.add(7);
    println!("{}: {}", visits.label, visits.value);
}
