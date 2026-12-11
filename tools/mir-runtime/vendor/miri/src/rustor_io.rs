//! Rustor adaptation: deterministic bounded standard I/O, never the host's descriptors.
use std::cell::RefCell;

#[derive(Default)]
struct State { input: Vec<u8>, position: usize, output: Vec<u8>, error: Vec<u8> }
thread_local! { static IO: RefCell<State> = RefCell::new(State::default()); }
pub fn reset(input: Vec<u8>) { IO.with(|io| *io.borrow_mut() = State { input, ..State::default() }); }
pub fn read(len: usize) -> Vec<u8> {
    IO.with(|io| {
        let mut io = io.borrow_mut();
        let end = io.position.saturating_add(len).min(io.input.len());
        let bytes = io.input[io.position..end].to_vec();
        io.position = end;
        bytes
    })
}
pub fn write(bytes: &[u8], error: bool) -> bool {
    IO.with(|io| {
        let mut io = io.borrow_mut();
        if io.output.len() + io.error.len() + bytes.len() > 65536 { return false; }
        if error { io.error.extend_from_slice(bytes); } else { io.output.extend_from_slice(bytes); }
        true
    })
}
pub fn state() -> (usize, String, String) {
    IO.with(|io| {
        let io = io.borrow();
        (io.position, String::from_utf8_lossy(&io.output).into_owned(), String::from_utf8_lossy(&io.error).into_owned())
    })
}
