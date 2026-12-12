import { obtenerProductos, obtenerProductosPorId, registrarUsuario, login, perfil, obtenerToken, misPedidos, actualizarUsuario} from './negocio.js';

const contenido = document.getElementById('contenido');

export function iniciarInterfaz() {
    document.getElementById('btn-catalogo').addEventListener('click', mostrarCatalogo);
    document.getElementById('btn-registro').addEventListener('click', mostrarRegistro);
    document.getElementById('btn-login').addEventListener('click', iniciarSesion);
    document.getElementById('btn-limpiar').addEventListener('click', limpiarInformacion);
    document.getElementById('btn-perfil').addEventListener('click', misDatos);
    document.getElementById('btn-logout').addEventListener('click', salir);
    document.getElementById('btn-mis-pedidos').addEventListener('click', misProductos);
    actualizarCabecera();
    mostrarCatalogo();
}

function mostrarInformacion(mensaje) {
    document.getElementById('texto-informacion').textContent = mensaje;
}

function limpiarInformacion() {
    mostrarInformacion('');
}

function actualizarCabecera(){
        const ulan = document.getElementById('usuario-anonimo');
        const ulau = document.getElementById('usuario-autenticado');
        const menuCli = document.getElementById('menu-cliente');

        const sesion = obtenerToken() != null;

        if(sesion){
            ulan.hidden = true;
            ulau.hidden = false;
            menuCli.hidden = false;
        }else{
            ulan.hidden = false;
            ulau.hidden = true;
            menuCli.hidden = true;
        }
}

async function mostrarCatalogo() {
    try {
        const productos = await obtenerProductos();
        contenido.innerHTML = `
            <h2>Catálogo de productos</h2>
            <label for="categorias">Categoría:</label>
            <select id="categorias"><option value="">Todas</option></select>
            <div id="tabla-catalogo" class="tabla"></div>`;
        const select = document.getElementById('categorias');
        const categorias = [];
        for (const producto of productos) {
            if (!categorias.includes(producto.categoria)) {
                categorias.push(producto.categoria);
                const opcion = document.createElement('option');
                opcion.value = producto.categoria;
                opcion.textContent = producto.categoria;
                select.appendChild(opcion);
            }
        }
        select.addEventListener('change', filtrarProductos);
        cargarTabla(productos);
    } catch (error) {
        mostrarInformacion(error.message);
    }
}

function cargarTabla(productos) {

    const tabla = document.getElementById('tabla-catalogo');

    tabla.innerHTML = `
        <div class="fila">
            <div>ID</div>
            <div>Nombre</div>
            <div>Precio</div>
            <div>Stock</div>
            <div>Categoría</div>
            <div>Acciones</div>
        </div>
    `;

    for (const producto of productos) {

        const fila = document.createElement('div');
        fila.className = 'fila';

        // Una celda por cada dato del producto.
        for (const dato of [
            producto.productoId,
            producto.nombre,
            producto.precio,
            producto.stock,
            producto.categoria
        ]) {
            const celda = document.createElement('div');
            celda.textContent = dato;
            fila.appendChild(celda);
        }

        const acciones = document.createElement('div');
        const boton = document.createElement('button');

        boton.textContent = 'Ver producto';

        boton.addEventListener('click', function () {
            mostrarDetalleProducto(producto.productoId);
        });

        acciones.appendChild(boton);
        fila.appendChild(acciones);
        tabla.appendChild(fila);
    }
}

async function filtrarProductos() {
    limpiarInformacion();
    const categoria = document.getElementById('categorias').value;
    try {
        const productos = await obtenerProductos(categoria);
        cargarTabla(productos);
    } catch (error) {
        mostrarInformacion(error.message);
    }
}

async function mostrarDetalleProducto(id) {
    limpiarInformacion();
    try {
        console.log("ID recibido:", id);
        console.log("Tipo de dato:", typeof id);

        const producto = await obtenerProductosPorId(id);
        contenido.innerHTML = '<h2>Detalles del producto</h2><form id="form-producto"></form><button id="volver">Volver al catálogo</button>';
        const formulario = document.getElementById('form-producto');
        for (const propiedad in producto) {
            const label = document.createElement('label');
            label.textContent = propiedad;
            label.htmlFor = 'detalle-' + propiedad;
            const input = document.createElement('input');
            input.id = label.htmlFor;
            input.value = producto[propiedad] ?? '';
            input.readOnly = true;
            formulario.appendChild(label);
            formulario.appendChild(input);
        }
        document.getElementById('volver').addEventListener('click', mostrarCatalogo);
    } catch (error) {
        mostrarInformacion(error.message);
    }
}

function mostrarRegistro() {
    limpiarInformacion();
    contenido.innerHTML = `
        <h2>Registro de usuario</h2>
        <form id="form-registro">
            <label for="username">Nombre de usuario</label><input id="username" name="username" required>
            <label for="password">Contraseña</label><input id="password" name="password" type="password" required>
            <label for="nombre">Nombre</label><input id="nombre" name="nombre" required>
            <label for="email">Correo electrónico</label><input id="email" name="email" type="email" required>
            <label for="telefono">Teléfono</label><input id="telefono" name="telefono" type="tel">
            <label for="direccion">Dirección</label><input id="direccion" name="direccion">

            <button type="submit">Registrarse</button>
            <button type="button" id="volver">Volver al catálogo</button>
        </form>`;
    document.getElementById('form-registro').addEventListener('submit', enviarRegistro);
    document.getElementById('volver').addEventListener('click', mostrarCatalogo);
}

async function enviarRegistro(evento) {
    evento.preventDefault();
    limpiarInformacion();
    const formulario = document.getElementById('form-registro');
    const usuario = {
        username: formulario.username.value,
        password: formulario.password.value,
        nombre: formulario.nombre.value,
        email: formulario.email.value
    };
    if (formulario.telefono.value !== '') usuario.telefono = formulario.telefono.value;
    if (formulario.direccion.value !== '') usuario.direccion = formulario.direccion.value;
    try {
        await registrarUsuario(usuario);
        mostrarInformacion('Usuario registrado correctamente');
        await mostrarCatalogo();
    } catch (error) {
        mostrarInformacion(error.message);
    }
}

function iniciarSesion(){
    limpiarInformacion();
    contenido.innerHTML = `
    <h2>Inicio de sesión</h2>
    <form id="form-login">
        <label for="username">Nombre de usuario</label>
        <input id="username" name="username" required>
        <label for="password">Contraseña</label>
        <input id="password" name="password" type="password" required>

        <button type="submit">Login</button>
        <button type="button" id="volver">Volver al catálogo</button>
    </form>`;
    const varia = document.getElementById('form-login').addEventListener('submit', logearse);
    document.getElementById('volver').addEventListener('click', mostrarCatalogo);
}

async function logearse(e) {
    e.preventDefault();
    limpiarInformacion();

    const formulario = document.getElementById('form-login');

    const user = formulario.username.value;
    const pass = formulario.password.value;

    try {
        await login(user, pass);
        mostrarInformacion('Sesión iniciada');
        actualizarCabecera();
        await mostrarCatalogo();
    } catch (error) {
        mostrarInformacion(error.message);
    }
}

async function misProductos(){
    limpiarInformacion();

    try{

        const datos = await misPedidos();

        const tabla = document.getElementById('tabla-catalogo');
        tabla.innerHTML = `<div class="fila"><div>ID</div><div>fecha</div>
            <div>estado</div><div>total</div></div>`;

        let filas = datos.map(d => `
            <div class="fila">
                <div>${d.pedidoId}</div> 
                <div>${d.fecha}</div> 
                <div>${d.estado}</div> 
                <div>${d.total}</div> 
            </div>    
        `).join('');
        tabla.innerHTML +=filas;
        console.log(datos);
    }catch(error){
        mostrarInformacion(error.message);
    }
}

async function misDatos(){
    let token = obtenerToken();

    let datos = await perfil(token);

    limpiarInformacion();
    contenido.innerHTML = `
    <form id="form-datos">
        <label for="username">Nombre de usuario</label>
        <input id="username" name="username" value="${datos.username}" required>

        <label for="nombre">Nombre</label>
        <input id="nombre" name="nombre" value="${datos.nombre}" required>

        <label for="email">Correo electrónico</label>
        <input id="email" name="email" type="email"  value="${datos.email}" required>

        <label for="telefono">Teléfono</label>
        <input id="telefono" name="telefono" value="${datos.telefono}" type="tel">

        <label for="direccion">Dirección</label>
        <input id="direccion" name="direccion" value="${datos.direccion}">

        <button id="actualizar">Guardar</button>
        <button type="button" id="volver">Volver al catálogo</button>
    </form>`;
    document.getElementById('form-datos').addEventListener('submit', guardarUsuario);
    document.getElementById('volver').addEventListener('click', mostrarCatalogo);
}

async function guardarUsuario(evento) {
    evento.preventDefault();
    console.log("He pulsado guardar");
    limpiarInformacion();

    const datos = {
        username: document.getElementById('username').value,
        nombre: document.getElementById('nombre').value,
        email: document.getElementById('email').value,
        telefono: document.getElementById('telefono').value,
        direccion: document.getElementById('direccion').value
    };

    try {
        await actualizarUsuario(datos);
        mostrarInformacion('Datos guardados correctamente');
    } catch (error) {
        mostrarInformacion(error.message);
    }
}

async function salir(e){
    e.preventDefault();
    limpiarInformacion();

    try{
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('nombreUsuario');
        sessionStorage.removeItem('tipoUsuario');
        actualizarCabecera();
        await mostrarCatalogo();
    }catch(error){
        mostrarInformacion(error.message);
    }
}
