// Inserción: observa cómo cambia el vector en cada iteración.
fn ordenar(datos: &mut [i32]) {
    for i in 1..datos.len() {
        let actual = datos[i];
        let mut j = i;
        while j > 0 && datos[j - 1] > actual {
            datos[j] = datos[j - 1];
            j -= 1;
        }
        datos[j] = actual;
    }
}

fn main() {
    let mut numeros = vec![4, 1, 3, 2];
    println!("Antes: {:?}", numeros);
    ordenar(&mut numeros);
    println!("Después: {:?}", numeros);
}
