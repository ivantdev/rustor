fn main() {
    let s = String::from("a");
    let r1 = &s;
    let r2 = &s;
    println!("{}", r1);
    println!("{}", r2);
}
