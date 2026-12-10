fn main() {
    let s = String::from("tab\t\u{1F980}\x41\"fin\"");
    println!("{}", s);
}
