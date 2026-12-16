import { 
    obtenerProductos 
} from "./negocio.js";

const contenido = document.getElementById('contenido');

export function iniciarInterfaz(){
    document.getElementById('btn-catalogo').addEventListener('click', catalogo);
    catalogo();
}

function mostrarInfo(mensaje){
    document.getElementById('texto-informacion').textContent = mensaje;
}

function tabla(productos) {
    const tabla = document.getElementById('tabla-catalogo');

    tabla.innerHTML = `
        <div class="fila">
            <div>ID</div>
            <div>Nombre</div>
            <div>Precio</div>
            <div>Stock</div>
            <div>Categoria</div>
            <div>Accion</div>
        </div>
    `;

    for (const producto of productos) {

        const fila = document.createElement('div');
        fila.className = 'fila';

        for(const dato of [
            producto.productoId,
            producto.nombre,
            producto.precio,
            producto.stock,
            producto.categoria
        ]){
            const celda = document.createElement('div');
            celda.textContent = dato;
            fila.appendChild(celda);
        }
        const acciones = document.createElement('div');
        const boton = document.createElement('button');

        boton.textContent = 'Ver';

        boton.addEventListener('click', function(){

        });
        acciones.appendChild(boton);
        fila.appendChild(acciones);
        tabla.appendChild(fila);
    }
}

function limpiarInformacion(){
    mostrarInfo('');
}

async function filtrarProductos() {
    limpiarInformacion();
    const categoria = document.getElementById('categorias').value;
    try {
        const productos = await obtenerProductos(categoria);
        tabla(productos);
    } catch (error) {
        mostrarInfo(error.message);
    }
}

async function catalogo(){
    try{
        const productos = await obtenerProductos();
        contenido.innerHTML = `
            <h2>Catalogo</h2>
            <label for="categorias">Categoria:</label>
            <select id="categorias">
                <option ="">Todas<option/>
            </select>
            <div id="tabla-catalogo" class="tabla"></div>
        `;
        const select = document.getElementById('categorias');
        const categorias = [];

        for (const producto of productos) {
            if(!categorias.includes(producto.categoria)){
                categorias.push(producto.categoria);

                const opcion = document.createElement('option');
                opcion.value = producto.categoria;
                opcion.textContent = producto.categoria;

                select.appendChild(opcion);
            }
        }
        select.addEventListener('change', filtrarProductos);
        tabla(productos);
    }catch(error){
        mostrarInfo(error.message);
    }
}