fn main() {
    let mut x = 1;
    let shared = &x;
    let exclusive = &mut x;
    *exclusive = *shared;
}
