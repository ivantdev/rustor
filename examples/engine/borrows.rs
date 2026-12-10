fn main() {
    let mut s = String::from("hola");
    let r1 = &s;
    let r2 = &s;
    println!("{}", r1);
    println!("{}", r2);
    s.push_str("!");
    let mut x = 2;
    let w = &mut x;
    *w = *w + 3;
    let r = &x;
    x = *r + 1;
    println!("{}", x);
    println!("{}", s);
}
