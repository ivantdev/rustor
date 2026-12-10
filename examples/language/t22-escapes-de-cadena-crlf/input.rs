fn main() {
    let s = String::from("a\
    b\u{1_F9_80}");
    println!("{}", s);
}
