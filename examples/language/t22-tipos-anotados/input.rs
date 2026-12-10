fn main() {
    let a: i32 = 1;
    let b: bool = true;
    let c: String = String::from("c");
    let r: &String = &c;
    let mut d: i32 = a;
    let m: &mut i32 = &mut d;
    *m = 3;
}
