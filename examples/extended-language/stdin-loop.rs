struct Total {
    value: i32,
    count: i32,
}

fn main() {
    let mut total = Total { value: 0, count: 0 };
    let mut line = String::new();
    loop {
        line.clear();
        if std::io::stdin().read_line(&mut line).unwrap() == 0 {
            break;
        }
        let text = line.trim();
        if text == "salir" {
            break;
        }
        total.value += text.parse::<i32>().unwrap();
        total.count += 1;
    }
    println!("{} valores; suma {}", total.count, total.value);
}
