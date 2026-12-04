'use strict';
import { obtenerProductos, obtenerProductosPorId} from "./negocio";
const contenido = document.getElementById('contenido');

let productos = obtenerProductos();
console.log(productos);



function cargarTabla(productos){

    const filas = productos.map(p =>`
        <div class="jg-tabla-fila">
            <div>${p.id}</div>
            <div>${p.nombre}</div>
            <div>${p.precio}</div>
            <div>${p.stock}</div>
            <div>${p.categoria}</div>
        </div>
    `).join('');

    return `
    <div class="jg-tabla">
        <div class="jg-tabla-fila jg-cabecera">
            <div>ID</div><div>Nombre</div><div>Precio</div><div>Stock</div><div>Categoria</div>
        </div>
        ${filas}
    <div>
    `;
}

contenido.innerHTML = cargarTabla(productos);