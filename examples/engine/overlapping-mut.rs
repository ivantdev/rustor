fn main() {
    let mut x = 1;
    let first = &mut x;
    let second = &mut x;
    *first = *second;
}
