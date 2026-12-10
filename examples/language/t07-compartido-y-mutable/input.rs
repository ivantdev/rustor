fn main() {
    let mut s = String::from("a");
    let r = &s;
    s.push_str("b");
    println!("{}", r);
}
