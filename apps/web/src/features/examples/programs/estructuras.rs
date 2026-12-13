#[derive(Debug)]
struct Equipo {
    nombre: String,
    puntuaciones: Vec<u16>,
}

impl Equipo {
    fn agregar(&mut self, puntos: u16) {
        self.puntuaciones.push(puntos);
    }
}

fn main() {
    let mut equipo = Equipo {
        nombre: String::from("Azul"),
        puntuaciones: vec![12, 8],
    };
    equipo.agregar(20);
    let primero: Option<&u16> = equipo.puntuaciones.first();
    println!("{}: {:?}", equipo.nombre, primero);
    let guardado = Box::new(equipo);
    println!("{:?}", guardado);
}
