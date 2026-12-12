#[allow(unexpected_cfgs)]
use std::io::{stdin, stdout, BufWriter, Read, Write};
#[cfg(local)]
const MT: bool = true;
#[cfg(not(local))]
const MT: bool = false;
struct Scanner {
    it: std::str::SplitAsciiWhitespace<'static>
}
impl Scanner {
    fn new() -> Self {
        let mut s = String::new();
        stdin().read_to_string(&mut s).expect("Failed read");
        Self { it: Box::leak(s.into_boxed_str()).split_ascii_whitespace() }
    }
    fn next<T: std::str::FromStr>(&mut self) -> T {
        return self.it.next().unwrap().parse().ok().expect("Failed parse");
    }
    fn bytes(&mut self) -> &'static [u8] {
        return self.it.next().unwrap().as_bytes();
    }
}
fn main() {
    let mut input = Scanner::new();
    let mut out = BufWriter::new(stdout().lock());
    let t: usize = if MT { input.next() } else { 1 };
    for _ in 0..t {
        let _n: usize = input.next();
        let s = input.bytes();
        let ones = s.iter().filter(|&&v| v == b'1').count();
        let mut sum = s[..ones].iter().filter(|&&v| v == b'1').count();
        let mut best = sum;
        for (&incoming, &outgoing) in s[ones..].iter().zip(s.iter()) {
            sum += (incoming == b'1') as usize;
            sum -= (outgoing == b'1') as usize;
            best = best.max(sum);
        }
        writeln!(out, "{}", ones - best).ok();
    }
}
