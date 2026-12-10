fn main() {
    let mut s = String::from("a");
    let m = &mut s;
    m.push_str("b");
}
