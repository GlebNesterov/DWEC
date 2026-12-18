import { 
    obtenerProductos, 
    obtenerProductosPorId, 
    registrarUsuario, 
    login, 
    perfil, 
    obtenerToken, 
    misPedidos, 
    actualizarUsuario, 
    esAdmin, 
    obtenerProductosAdmin,
    crearProducto,
    editarProducto,
    eliminarProducto,
    obtenerPedidosAdmin,
    obtenerPedidoPorId,
    cambiarEstadoPedido,
    obtenerUsuariosAdmin,
    cambiarEstadoUsuario,
    eliminarUsuario
} from './negocio.js';

const contenido = document.getElementById('contenido');

export function iniciarInterfaz() {
    document.getElementById('btn-catalogo').addEventListener('click', mostrarCatalogo);
    document.getElementById('btn-registro').addEventListener('click', mostrarRegistro);
    document.getElementById('btn-login').addEventListener('click', iniciarSesion);
    document.getElementById('btn-limpiar').addEventListener('click', limpiarInformacion);
    document.getElementById('btn-perfil').addEventListener('click', misDatos);
    document.getElementById('btn-logout').addEventListener('click', salir);
    document.getElementById('btn-mis-pedidos').addEventListener('click', misProductos);
    document.getElementById('btn-admin-productos').addEventListener('click', adminProductos);
    document.getElementById('btn-admin-usuarios').addEventListener('click', adminUsuarios);
    document.getElementById('btn-admin-pedidos').addEventListener('click', adminPedidos);
    actualizarCabecera();
    mostrarCatalogo();
}

function mostrarInformacion(mensaje) {
    document.getElementById('texto-informacion').textContent = mensaje;
}

function limpiarInformacion() {
    mostrarInformacion('');
}

function actualizarCabecera() {
    const ulan = document.getElementById('usuario-anonimo');
    const ulau = document.getElementById('usuario-autenticado');
    const menuCli = document.getElementById('menu-cliente');
    const ulad = document.getElementById('menu-admin');

    const sesion = obtenerToken() != null;

    console.log("Sesión:", sesion);
    console.log("Es administrador:", esAdmin());
    console.log("Tipo de usuario:", sessionStorage.getItem('tipoUsuario'));

    if (sesion && esAdmin()) {
        ulan.hidden = true;
        ulau.hidden = false;
        menuCli.hidden = true;
        ulad.hidden = false;
    } else if (sesion) {
        ulan.hidden = true;
        ulau.hidden = false;
        menuCli.hidden = false;
        ulad.hidden = true;
    } else {
        ulan.hidden = false;
        ulau.hidden = true;
        menuCli.hidden = true;
        ulad.hidden = true;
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

function mostrarCrearProducto() {
    limpiarInformacion();

    contenido.innerHTML = `
        <h2>Crear producto</h2>

        <form id="form-producto">
            <label for="nombre">Nombre</label>
            <input id="nombre" required>

            <label for="descripcion">Descripción</label>
            <input id="descripcion">

            <label for="precio">Precio</label>
            <input id="precio" type="number" step="0.01" min="0" required>

            <label for="stock">Stock</label>
            <input id="stock" type="number" min="0" required>

            <label for="categoria">Categoría</label>
            <input id="categoria" required>

            <button type="submit">Crear producto</button>
            <button type="button" id="volver">Volver</button>
        </form>
    `;

    document.getElementById('form-producto')
        .addEventListener('submit', guardarNuevoProducto);

    document.getElementById('volver')
        .addEventListener('click', adminProductos);
}

async function adminProductos() {
    limpiarInformacion();

    try {
        const productos = await obtenerProductosAdmin();

        contenido.innerHTML = `
            <h2>Administrar productos</h2>
            <button id="btn-crear-producto">Crear producto</button>
            <div id="tabla-productos" class="tabla"></div>
        `;

        const tabla = document.getElementById('tabla-productos');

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
            tabla.innerHTML += `
                <div class="fila">
                    <div>${producto.productoId}</div>
                    <div>${producto.nombre}</div>
                    <div>${producto.precio}</div>
                    <div>${producto.stock}</div>
                    <div>${producto.categoria}</div>
                    <div>
                        <button class="editar" data-id="${producto.productoId}">
                            Editar
                        </button>
                        <button class="eliminar" data-id="${producto.productoId}">
                            Eliminar
                        </button>
                    </div>
                </div>
            `;
        }

        document.getElementById('btn-crear-producto').addEventListener('click', mostrarCrearProducto);

        document.querySelectorAll('.editar').forEach(boton => {
            boton.addEventListener('click', () => {
                mostrarEditarProducto(boton.dataset.id);
                console.log(boton.dataset.id);
            });
        });

        document.querySelectorAll('.eliminar').forEach(boton => {
            boton.addEventListener('click', () => {
                borrarProducto(boton.dataset.id);
            });
        });

    } catch (error) {
        mostrarInformacion(error.message);
    }
}

async function guardarNuevoProducto(e) {
    e.preventDefault();
    limpiarInformacion();

    const producto = {
        nombre: document.getElementById('nombre').value,
        descripcion: document.getElementById('descripcion').value,
        precio: Number(document.getElementById('precio').value),
        stock: Number(document.getElementById('stock').value),
        categoria: document.getElementById('categoria').value
    };

    try {
        await crearProducto(producto);

        await adminProductos();

        mostrarInformacion('Producto creado correctamente');

    } catch (error) {
        mostrarInformacion(error.message);
    }
}

async function mostrarEditarProducto(id) {
    limpiarInformacion();

    try {
        const producto = await obtenerProductosPorId(id);

        contenido.innerHTML = `
            <h2>Editar producto</h2>

            <form id="form-editar-producto">
                <label for="nombre">Nombre</label>
                <input id="nombre" value="${producto.nombre}" required>

                <label for="descripcion">Descripción</label>
                <input id="descripcion" value="${producto.descripcion ?? ''}">

                <label for="precio">Precio</label>
                <input id="precio" type="number" step="0.01"
                    min="0" value="${producto.precio}" required>

                <label for="stock">Stock</label>
                <input id="stock" type="number"
                    min="0" value="${producto.stock}" required>

                <label for="categoria">Categoría</label>
                <input id="categoria" value="${producto.categoria}" required>

                <button type="submit">Guardar cambios</button>
                <button type="button" id="volver">Volver</button>
            </form>
        `;

        document.getElementById('form-editar-producto')
            .addEventListener('submit', (e) => {
                guardarProductoEditado(e, id);
            });

        document.getElementById('volver')
            .addEventListener('click', adminProductos);

    } catch (error) {
        mostrarInformacion(error.message);
    }
}

async function guardarProductoEditado(e, id) {
    e.preventDefault();
    limpiarInformacion();

    const producto = {
        nombre: document.getElementById('nombre').value,
        descripcion: document.getElementById('descripcion').value,
        precio: Number(document.getElementById('precio').value),
        stock: Number(document.getElementById('stock').value),
        categoria: document.getElementById('categoria').value
    };

    try {
        await editarProducto(id, producto);

        await adminProductos();

        mostrarInformacion('Producto actualizado correctamente');

    } catch (error) {
        mostrarInformacion(error.message);
    }
}

function borrarProducto(id) {
    limpiarInformacion();

    contenido.innerHTML = `
        <h2>Eliminar producto</h2>
        <p>¿Quieres eliminar el producto con ID ${id}?</p>

        <button id="confirmar">Eliminar</button>
        <button id="cancelar">Cancelar</button>
    `;

    document.getElementById('confirmar')
        .addEventListener('click', async () => {
            try {
                await eliminarProducto(id);

                await adminProductos();

                mostrarInformacion('Producto eliminado correctamente');

            } catch (error) {
                mostrarInformacion(error.message);
            }
        });

    document.getElementById('cancelar')
        .addEventListener('click', adminProductos);
}

async function adminPedidos() {
    limpiarInformacion();

    try {
        const pedidos = await obtenerPedidosAdmin();

        contenido.innerHTML = `
        <h2>Mis pedidos</h2>
        <div id="tabla-pedidos" class="tabla"></div>`;

        const tabla = document.getElementById('tabla-pedidos');

        tabla.innerHTML = `
            <div class="fila">
                <div>ID</div>
                <div>Usuario</div>
                <div>Fecha</div>
                <div>Estado</div>
                <div>Total</div>
                <div>Acciones</div>
            </div>
        `;

        for (const pedido of pedidos) {
            tabla.innerHTML += `
                <div class="fila">
                    <div>${pedido.pedidoId}</div>
                    <div>${pedido.usuarioId}</div>
                    <div>${pedido.fecha}</div>
                    <div>${pedido.estado}</div>
                    <div>${pedido.total} €</div>
                    <div>
                        <button class="detalle-pedido" data-id="${pedido.pedidoId}">
                            Ver
                        </button>

                        <button class="estado-pedido" data-id="${pedido.pedidoId}">
                            Cambiar
                        </button>
                    </div>
                </div>
            `;
        }

        document.querySelectorAll('.detalle-pedido').forEach(boton => {
            boton.addEventListener('click', () => {
                mostrarDetallePedido(boton.dataset.id);
            });
        });

        document.querySelectorAll('.estado-pedido').forEach(boton => {
            boton.addEventListener('click', () => {
                mostrarCambiarEstado(boton.dataset.id);
            });
        });

    } catch (error) {
        mostrarInformacion(error.message);
    }
}

async function mostrarDetallePedido(id) {
    limpiarInformacion();

    try {
        const pedido = await obtenerPedidoPorId(id);

        contenido.innerHTML = `
            <h2>Detalle del pedido</h2>

            <p>ID: ${pedido.pedidoId}</p>
            <p>Usuario: ${pedido.usuarioId}</p>
            <p>Fecha: ${pedido.fecha}</p>
            <p>Estado: ${pedido.estado}</p>
            <p>Dirección: ${pedido.direccionEnvio ?? ''}</p>
            <p>Total: ${pedido.total} €</p>
            <p>Observaciones: ${pedido.observaciones ?? ''}</p>

            <button id="volver">Volver</button>
        `;

        document.getElementById('volver')
            .addEventListener('click', adminPedidos);

    } catch (error) {
        mostrarInformacion(error.message);
    }
}   

async function mostrarCambiarEstado(id) {
    limpiarInformacion();

    try {
        const pedido = await obtenerPedidoPorId(id);

        contenido.innerHTML = `
            <h2>Cambiar estado del pedido ${id}</h2>

            <form id="form-estado">
                <label for="estado">Estado</label>

                <select id="estado" required>
                    <option value="pendiente">Pendiente</option>
                    <option value="procesando">Procesando</option>
                    <option value="enviado">Enviado</option>
                    <option value="entregado">Entregado</option>
                    <option value="cancelado">Cancelado</option>
                </select>

                <button type="submit">Guardar</button>
                <button type="button" id="volver">Volver</button>
            </form>
        `;

        document.getElementById('estado').value = pedido.estado;

        document.getElementById('form-estado')
            .addEventListener('submit', (e) => {
                guardarEstadoPedido(e, id);
            });

        document.getElementById('volver')
            .addEventListener('click', adminPedidos);

    } catch (error) {
        mostrarInformacion(error.message);
    }
}

async function guardarEstadoPedido(e, id) {
    e.preventDefault();
    limpiarInformacion();

    const estado = document.getElementById('estado').value;

    try {
        await cambiarEstadoPedido(id, estado);

        await adminPedidos();

        mostrarInformacion('Estado actualizado correctamente');

    } catch (error) {
        mostrarInformacion(error.message);
    }
}

function mostrarEstadoUsuario(id) {
    limpiarInformacion();

    contenido.innerHTML = `
        <h2>Cambiar estado del usuario</h2>

        <form id="form-estado-usuario">
            <label for="estado">Estado</label>

            <select id="estado" required>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
            </select>

            <button type="submit">Guardar</button>
            <button type="button" id="volver">Volver</button>
        </form>
    `;

    document.getElementById('form-estado-usuario')
        .addEventListener('submit', (e) => {
            guardarEstadoUsuario(e, id);
        });

    document.getElementById('volver')
        .addEventListener('click', adminUsuarios);
}

async function adminUsuarios() {
    limpiarInformacion();

    try {
        const usuarios = await obtenerUsuariosAdmin();

        console.log(usuarios);

        contenido.innerHTML = `
            <h2>Administrar usuarios</h2>
            <div id="tabla-usuarios" class="tabla"></div>
        `;

        const tabla = document.getElementById('tabla-usuarios');

        tabla.innerHTML = `
            <div class="fila">
                <div>ID</div>
                <div>Usuario</div>
                <div>Nombre</div>
                <div>Email</div>
                <div>Estado</div>
                <div>Acciones</div>
            </div>
        `;

        for (const usuario of usuarios) {
            tabla.innerHTML += `
                <div class="fila">
                    <div>${usuario.usuarioId}</div>
                    <div>${usuario.username}</div>
                    <div>${usuario.nombre}</div>
                    <div>${usuario.email}</div>
                    <div>${usuario.estado}</div>
                    <div>
                        <button class="estado-usuario"
                            data-id="${usuario.usuarioId}">
                            Cambiar
                        </button>

                        <button class="eliminar-usuario"
                            data-id="${usuario.usuarioId}">
                            Eliminar
                        </button>
                    </div>
                </div>
            `;
        }

        document.querySelectorAll('.estado-usuario').forEach(boton => {
            boton.addEventListener('click', () => {
                mostrarEstadoUsuario(boton.dataset.id);
            });
        });

        document.querySelectorAll('.eliminar-usuario').forEach(boton => {
            boton.addEventListener('click', () => {
                borrarUsuario(boton.dataset.id);
            });
        });

    } catch (error) {
        mostrarInformacion(error.message);
    }
}

function borrarUsuario(id) {
    limpiarInformacion();

    contenido.innerHTML = `
        <h2>Eliminar usuario</h2>

        <p>¿Quieres eliminar el usuario con ID ${id}?</p>

        <button id="confirmar">Eliminar</button>
        <button id="cancelar">Cancelar</button>
    `;

    document.getElementById('confirmar')
        .addEventListener('click', async () => {
            try {
                await eliminarUsuario(id);

                await adminUsuarios();

                mostrarInformacion('Usuario eliminado correctamente');

            } catch (error) {
                mostrarInformacion(error.message);
            }
        });

    document.getElementById('cancelar')
        .addEventListener('click', adminUsuarios);
}