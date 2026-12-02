// Pinta las tarjetas de disciplinas que el administrador guarda.
// Así, cuando agrega o edita una disciplina, se ve en la página de servicios.

import { leerDisciplinas } from './almacen.js';

const crearTarjeta = (disciplina) => {
    let imagen = disciplina.imagen;
    if (typeof imagen !== 'string' || imagen.trim() === '') {
        imagen = './assets/img/Disciplina.png';
    }

    let icono = disciplina.icono;
    if (typeof icono !== 'string' || icono.trim() === '') {
        icono = 'sports_martial_arts';
    }

    const tarjeta = document.createElement('div');
    tarjeta.className = 'carta-disciplina';

    // Imagen principal de la disciplina.
    const contenedorImagen = document.createElement('div');
    contenedorImagen.className = 'disciplina-img';

    const imagenElemento = document.createElement('img');
    imagenElemento.src = imagen;
    imagenElemento.alt = disciplina.nombre;

    contenedorImagen.append(imagenElemento);

    // Textos de la disciplina. Se usa textContent para no interpretar HTML.
    const info = document.createElement('div');
    info.className = 'disciplina_info';

    const titulo = document.createElement('h1');
    titulo.textContent = disciplina.nombre;

    const descripcion = document.createElement('p');
    descripcion.textContent = disciplina.descripcion;

    const beneficio = document.createElement('div');
    beneficio.className = 'disciplina_beneficio';

    const iconoElemento = document.createElement('img');
    iconoElemento.src = './assets/icon/' + icono + '.svg';
    iconoElemento.alt = icono;

    const beneficioTexto = document.createElement('p');
    beneficioTexto.textContent = 'Beneficio: ' + disciplina.beneficio;

    beneficio.append(iconoElemento, beneficioTexto);

    const boton = document.createElement('button');
    boton.textContent = 'CONOCER DISCIPLINA';

    info.append(titulo, descripcion, beneficio, boton);

    const borde = document.createElement('div');
    borde.className = 'borde_animado';

    tarjeta.append(contenedorImagen, info, borde);

    return tarjeta;
};

export const iniciarServicios = () => {
    const contenedor = document.getElementById('lista-disciplinas');
    if (contenedor === null) return;

    const disciplinas = leerDisciplinas();

    // Vaciamos el contenedor antes de volver a pintar las tarjetas.
    contenedor.textContent = '';

    if (disciplinas.length === 0) {
        const vacio = document.createElement('p');
        vacio.className = 'servicios-vacio';
        vacio.textContent = 'Todavía no hay disciplinas registradas.';
        contenedor.append(vacio);
        return;
    }

    for (const disciplina of disciplinas) {
        contenedor.append(crearTarjeta(disciplina));
    }
};
