fn main() {
    let original = String::from("hola");
    let mut cloned = original.clone();
    cloned.push_str("!");
    let mut x = 5;
    let y = x;
    let a = true;
    let b = a;
    x = y * 2 + 1 - 3;
    println!("{}", original);
    println!("{}", cloned);
    println!("{}", x);
    println!("{}", y);
    println!("{}", b);
    let mut out = String::from("viejo");
    {
        let first = String::from("primero");
        let second = String::from("segundo");
        let transfer = String::from("nuevo");
        out = transfer;
    }
    println!("{}", out);
}
