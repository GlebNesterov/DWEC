'use strict'
const URL = 'http://localhost:8000';

async function procesar(response){
    let datos;

    try{
        datos = await response.json();
    }catch(error){
        throw new Error('Error al procesar productos de la api');
    }

    if(!response.ok){
        throw new Error('Error de respuesta');
    }
    return datos;
}

export async function obtenerProductos(categoria = ''){
    let url = URL + '/productos';

    if(categoria !== ''){
        url += '?categoria=' + encodeURIComponent(categoria);
    }

    const response = await fetch(url);
    return await procesar(response);
}