fn main() {
    let a = String::from("a");
    {
        let b = String::from("b");
        {
            let c = a;
            println!("{}", c);
        }
        println!("{}", b);
    }
}
