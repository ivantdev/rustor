fn main() {
    let mut x = 1;
    let r = &x;
    println!("{}", r);
    let y = *r + 1;
    let m = &mut x;
    *m = y;
    println!("{}", x);
}
