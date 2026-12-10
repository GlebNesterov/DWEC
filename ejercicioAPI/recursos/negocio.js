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
    const respuesta = await fetch(URL_BASE + '/productos/' + id);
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

export async function perfil(token){
    const response = await fetch(URL_BASE + '/auth/me', {
        headers: {Authorization: `Bearer ${token}`}
    });

    if(!response.ok){
        throw new Error(`Error al consultar el usuario ${response.status}`);
    }

    return response.json();
}