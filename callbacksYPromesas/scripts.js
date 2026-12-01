'use strict';
import Producto from "./Producto.js";


const productos = [
{ id: 1, nombre: "Teclado", precio: 25, stock: 10 },
{ id: 34, nombre: "Ratón", precio: 15, stock: 5 },
{ id: 3, nombre: "Monitor", precio: 150, stock: 0 },
{ id: 57, nombre: "Webcam", precio: 40, stock: 8 },
{ id: 5, nombre: "Impresora", precio: 120, stock: 3 }
];

//let datos = [];
//datos = productos.map(p => new Producto(p.id, p.nombre, p.precio, p.stock));
//console.log(datos); 
console.log();

// buscarPorId
function buscarPorId(id, callback){
    let res;
    for (let prod of productos) {
        if(prod.id === id){
            res = prod;
        }
    }
    setTimeout(() =>{
        if(res !== undefined){
            callback(res, null);
        }else{
            callback(null, new Error('No se ha encontrado el producto'));
        }
    }, 1000);
}

/*
buscarPorId(2, (accept, decline)=>{
    if(accept){
        console.log('Prodcuto: ', accept);
    }else{
        console.log('Error: ', decline);
    }
});
*/

// comprobarStock
function comprobarStock(producto, cantidad, callback){
    let res;
    if(producto.stock >= cantidad){
        res = cantidad * producto.precio;
    }
    setTimeout(() =>{
        if(res !== undefined){
           callback(res, null); 
        }else{
            callback(null, new Error('Producto'))
        }
    }, 1000);
}

/*
comprobarStock(productos[0], 5 ,(accept, decline) =>{
    if(accept){
        console.log('Total: ', accept);
    }else{
        console.log('Error: ', decline);
    }
});
*/

// registrarCompra
function registrarCompra(producto, cantidad, callback){
    let res;
    if(producto.stock >= cantidad){
        producto.stock -= cantidad;
        res = producto.stock;
    }
    setTimeout(() =>{
        if(res !== undefined){
            callback(res, null);
        }else{
            callback(null, new Error('No se ha podido registrar la compra'));
        }
    }, 1000);
}
/*
registrarCompra(productos[0], 5, (accept, decline) =>{
    if(accept){
        console.log('Stock actualizado: ', accept);
    }else{
        console.log('Error: ', decline);
    }
});
*/

console.log(productos[0]);


function comprara(id, cantidad ,callback){
    let index = id - 1;

    buscarPorId(id, (accept, decline)=>{ 
        if(accept){
        console.log('Prodcuto: ', accept);
        }else{
            console.log('Error: ', decline);
            return;
        }
    });
    comprobarStock(productos[index], 190 ,(accept, decline) =>{
    if(accept){
        console.log('Total: ', accept);
    }else{
        console.log('Error: ', decline);
        return;
    }
    registrarCompra(productos[index], 5, (accept, decline) =>{
        if(accept){
            console.log('Stock actualizado: ', accept);
        }else{
            console.log('Error: ', decline);
            return;
        }
    });
});
}