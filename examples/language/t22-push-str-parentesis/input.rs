fn main() {
    let mut s = String::from("a");
    (s).push_str("b");
    ((s)).push_str(("c"));
}
