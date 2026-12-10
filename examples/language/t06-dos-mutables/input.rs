fn main() {
    let mut s = String::from("a");
    let a = &mut s;
    let b = &mut s;
    println!("{}", a);
    println!("{}", b);
}
