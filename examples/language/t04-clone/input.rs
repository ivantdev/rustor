fn main() {
    let s = String::from("hola");
    let mut c = s.clone();
    c.push_str(" mundo");
    println!("{}", s);
    println!("{}", c);
}
