fn main() {
    let r;
    {
        let x: i32 = 5;
        r = &x;
    }
    println!("{}", r);
}
