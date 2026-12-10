fn main() {
    let mut s = String::from("a");
    let r = &s;
    println!("{}", r);
    s.push_str("b");
    println!("{}", s);
}
