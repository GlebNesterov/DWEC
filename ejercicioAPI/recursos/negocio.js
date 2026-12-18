const URL_BASE = 'http://localhost:8000';

async function procesarRespuesta(respuesta) {
    let datos;
    try {
        datos = await respuesta.json();
    } catch (error) {
        if (respuesta.status === 204) return null;
        throw new Error('Respuesta no válida. HTTP: ' + respuesta.status);
    }

    if (!respuesta.ok) {
        let mensaje = 'Error HTTP: ' + respuesta.status;
        if (Array.isArray(datos.detail)) {
            for (const error of datos.detail) {
                mensaje += ' - ' + (error.msg || JSON.stringify(error));
            }
        } else if (typeof datos.detail === 'string') {
            mensaje += ': ' + datos.detail;
        } else if (datos.detail) {
            mensaje += ': ' + JSON.stringify(datos.detail);
        }
        throw new Error(mensaje);
    }
    
    return datos;
}

export async function obtenerProductos(categoria = '') {
    let url = URL_BASE + '/productos';
    if (categoria !== '') {
        url += '?categoria=' + encodeURIComponent(categoria);
    }
    const respuesta = await fetch(url);
    return await procesarRespuesta(respuesta);
}

export async function obtenerProductosPorId(id) {
    const respuesta = await fetch(URL_BASE + `/productos/${id}`);
    return await procesarRespuesta(respuesta);
}

export async function registrarUsuario(usuario) {
    const respuesta = await fetch(URL_BASE + '/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(usuario)
    });
    return await procesarRespuesta(respuesta);
}

export async function misPedidos(){
    let url = URL_BASE + '/pedidos';
    const token = obtenerToken();

    const response = await fetch(url, {
        headers: {Authorization :`Bearer ${token}`}
    });
    if(!response.ok){
        throw new Error(`Error: ${response.status}`);
    }
    return await response.json();
}

export async function login(user, pass){
    let response = await fetch(URL_BASE + '/auth/login', {
        method: 'POST',
        headers: {'Content-Type' : 'application/json'},
        body: JSON.stringify({
            username: user,
            password: pass
        })
    });
    if(!response.ok){
        throw new Error(`Error al iniciar la sesión: ${response.status}`);
    }

    const data = await response.json();
    sessionStorage.setItem("token",data.access_token);
    sessionStorage.setItem("tipoUsuario",data.tipo);
    sessionStorage.setItem("nombreUsuario",data.nombre);
    return data;
}

export async function actualizarUsuario(datos) {
    let url = URL_BASE + '/usuarios/me';
    const token = obtenerToken();

    const respuesta = await fetch(url, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(datos)
    });
    return await procesarRespuesta(respuesta);
}


export async function perfil(){
    const token = obtenerToken();
    const response = await fetch(URL_BASE + '/usuarios/me', {
        headers: {Authorization: `Bearer ${token}`}
    });

    if(!response.ok){
        throw new Error(`Error al consultar el usuario ${response.status}`);
    }

    return response.json();
}

export function obtenerToken(){
    return sessionStorage.getItem('token');
}

export function esAdmin() {
    return sessionStorage.getItem('tipoUsuario') === 'administrador';
}

export async function obtenerProductosAdmin() {
    const token = obtenerToken();

    const respuesta = await fetch(URL_BASE + '/admin/productos', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return await procesarRespuesta(respuesta);
}

export async function crearProducto(producto) {
    const token = obtenerToken();
    const respuesta = await fetch(URL_BASE + '/admin/productos', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(producto)
    });

    return await procesarRespuesta(respuesta);
}

export async function editarProducto(id, producto) {
    const token = obtenerToken();

    const respuesta = await fetch(URL_BASE + `/admin/productos/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(producto)
    });

    return await procesarRespuesta(respuesta);
}

export async function eliminarProducto(id) {
    const token = obtenerToken();

    const respuesta = await fetch(URL_BASE + `/admin/productos/${id}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return await procesarRespuesta(respuesta);
}

export async function obtenerPedidosAdmin() {
    const token = obtenerToken();

    const respuesta = await fetch(URL_BASE + '/admin/pedidos', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return await procesarRespuesta(respuesta);
}

export async function obtenerPedidoPorId(id) {
    const token = obtenerToken();

    const respuesta = await fetch(URL_BASE + `/admin/pedidos/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return await procesarRespuesta(respuesta);
}

export async function cambiarEstadoPedido(id, estado) {
    const token = obtenerToken();

    const respuesta = await fetch(URL_BASE + `/admin/pedidos/${id}/estado`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ estado: estado })
    });

    return await procesarRespuesta(respuesta);
}

export async function obtenerUsuariosAdmin() {
    const token = obtenerToken();

    const respuesta = await fetch(URL_BASE + '/admin/usuarios', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return await procesarRespuesta(respuesta);
}

export async function cambiarEstadoUsuario(id, estado) {
    const token = obtenerToken();

    const respuesta = await fetch(
        URL_BASE + '/admin/usuarios/' + id + '/estado', {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ estado: estado })
        }
    );

    return await procesarRespuesta(respuesta);
}

export async function eliminarUsuario(id) {
    const token = obtenerToken();

    const respuesta = await fetch(
        URL_BASE + '/admin/usuarios/' + id, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return await procesarRespuesta(respuesta);
}