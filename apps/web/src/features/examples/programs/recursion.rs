fn factorial(n: u32) -> u32 {
    if n <= 1 {
        return 1;
    }
    let anterior = factorial(n - 1);
    let resultado = n * anterior;
    resultado
}

fn main() {
    let numero: u32 = 4;
    let resultado = factorial(numero);
    println!("{}! = {}", numero, resultado);
}
