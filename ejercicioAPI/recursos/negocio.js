async function obtenerProductos(){
    try{
        const response = await fetch('http://127.0.0.1:8000/productos');

        if(!response.ok){
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();
        //console.log('Datos recibidos', data);
        return data;
    }catch(error){
        console.log('Error al realizar la solicitud ', error.message);
    }
}

async function obtenerProductosPorId(){
    try{
        const response = await fetch(`http://127.0.0.1:8000/productos/${id}`);

        if(!response.ok){
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();
        //console.log('Datos recibidos', data);
        return data;
    }catch(error){
        console.log('Error al realizar la solicitud ', error.message);
    }
}

export {obtenerProductos, obtenerProductosPorId};


class Negocio{


}