fn longitud(texto: &str) -> usize {
    texto.len()
}

fn main() {
    let original = String::from("hola");
    let copia = original.clone();
    let transferido = original;
    let referencia: &String = &transferido;
    let bytes: &[u8] = referencia.as_bytes();
    let tamano: usize = longitud(referencia);
    println!("{} / {} / {} bytes", transferido, copia, tamano);
    println!("Primer byte: {}", bytes[0]);
}
