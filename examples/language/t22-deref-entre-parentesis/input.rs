fn main() {
    let mut x = 1;
    let r = &mut x;
    *(r) = 2;
    let y = *(r) + (1);
    println!("{}", (y));
}
