fn aumentar(valor: &mut i32) {
    *valor += 1;
}

fn main() {
    let mut puntos: i32 = 10;
    {
        let primero: &i32 = &puntos;
        let segundo: &i32 = &puntos;
        println!("Compartidos: {} y {}", primero, segundo);
    }
    {
        let exclusivo: &mut i32 = &mut puntos;
        aumentar(exclusivo);
        println!("Exclusivo: {}", exclusivo);
    }
    println!("Resultado: {}", puntos);
}
