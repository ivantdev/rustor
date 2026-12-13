fn main() {
    let byte: u8 = 255;
    let indice: usize = 3;
    let entero: i32 = -7;
    let distancia: i64 = 1_000;
    let proporcion: f32 = 0.5;
    let activo: bool = true;
    let letra: char = 'ñ';
    let datos: [u8; 4] = [10, 20, 30, 40];
    let s: &[u8] = &datos[1..];
    let texto: &str = "Rust";
    let par: (u8, bool) = (byte, activo);
    println!("{} {} {} {} {} {} {}", byte, indice, entero, distancia, proporcion, letra, texto);
    println!("{} {}", s[0], par.1);
}
