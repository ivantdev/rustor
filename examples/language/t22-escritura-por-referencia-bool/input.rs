fn main() {
    let mut b = true;
    let m = &mut b;
    *m = false;
}
