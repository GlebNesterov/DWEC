class Producto{
    #id;
    #nombre;
    #precio;
    #stock;

    constructor(id, nombre, precio, stock){
        this.#id = id;
        this.#nombre = nombre;
        this.#precio = precio;
        this.#stock = stock;
    }

    get id(){
        return this.#id;
    }

    get nombre(){
        return this.#nombre;
    }

    get precio(){
        return this.#precio;
    }

    get stock(){
        return this.#stock;
    }
}

export default Producto;