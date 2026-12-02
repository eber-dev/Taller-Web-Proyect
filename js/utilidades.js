// Funciones pequeñas que se repiten en varias partes de la página.

// Saca las iniciales del instructor cuando el administrador no las escribe.
export const obtenerIniciales = (nombre) => {
    const partes = String(nombre).trim().split(' ');
    let iniciales = '';

    for (const parte of partes) {
        if (parte.length > 0 && iniciales.length < 2) {
            iniciales += parte[0];
        }
    }

    if (iniciales.length === 0) return 'BA';
    return iniciales.toUpperCase();
};

// Devuelve la fecha actual en un formato fácil de leer.
export const obtenerFechaActual = () => {
    const fecha = new Date();
    const dia = String(fecha.getDate()).padStart(2, '0');
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const anio = fecha.getFullYear();
    const horas = String(fecha.getHours()).padStart(2, '0');
    const minutos = String(fecha.getMinutes()).padStart(2, '0');
    return `${dia}/${mes}/${anio} ${horas}:${minutos}`;
};
