use std::thread;

fn sumar(datos: Vec<u32>) -> u32 {
    let mut total: u32 = 0;
    for numero in datos {
        total += numero;
    }
    let v = [0];
    v[1];
    total
}

fn main() {
    let datos = vec![2_u32, 4, 6];
    // El vector se mueve al hilo; main conserva el JoinHandle.
    let trabajo = thread::spawn(move || {
        let parcial = sumar(datos);
        parcial * 2
    });
    let local: u32 = 3;
    let resultado = trabajo.join().expect("El hilo terminó con error");
    println!("{} + {} = {}", resultado, local, resultado + local);
}
