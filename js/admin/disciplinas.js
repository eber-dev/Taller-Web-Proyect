// Vista de disciplinas del panel: crear, editar y eliminar tarjetas.

import {
    leerDisciplinas,
    agregarDisciplina,
    actualizarDisciplina,
    eliminarDisciplina,
} from '../almacen.js';
import { iconosDisponibles } from '../disciplinas.js';

const valorCampo = (formulario, nombre) => {
    return formulario.querySelector(`[name="${nombre}"]`).value.trim();
};

// Crea una línea de datos con una etiqueta en negrita y su valor.
const crearDato = (etiqueta, valor) => {
    const linea = document.createElement('p');

    const negrita = document.createElement('strong');
    negrita.textContent = etiqueta + ':';

    linea.append(negrita, document.createTextNode(' ' + valor));
    return linea;
};

const rellenarIconos = () => {
    const select = document.getElementById('select-icono');
    if (select === null) return;
    if (select.options.length > 0) return;

    select.textContent = '';

    for (const icono of iconosDisponibles) {
        const opcion = document.createElement('option');
        opcion.value = icono.valor;
        opcion.textContent = icono.texto;
        select.append(opcion);
    }
};

const crearTarjeta = (disciplina) => {
    let imagen = disciplina.imagen;
    if (typeof imagen !== 'string' || imagen.trim() === '') {
        imagen = './assets/img/Disciplina.png';
    }

    let icono = disciplina.icono;
    if (typeof icono !== 'string' || icono.trim() === '') {
        icono = 'sports_martial_arts';
    }

    const tarjeta = document.createElement('article');
    tarjeta.className = 'admin-tarjeta';

    const imagenTarjeta = document.createElement('img');
    imagenTarjeta.className = 'admin-tarjeta-imagen';
    imagenTarjeta.src = imagen;
    imagenTarjeta.alt = disciplina.nombre;

    // Cabecera con el nombre y la etiqueta de disciplina.
    const cabecera = document.createElement('div');
    cabecera.className = 'admin-tarjeta-cabecera';

    const titulo = document.createElement('h3');
    titulo.textContent = disciplina.nombre;

    const etiqueta = document.createElement('span');
    etiqueta.className = 'admin-tag';
    etiqueta.textContent = 'DISCIPLINA';

    cabecera.append(titulo, etiqueta);

    const descripcion = document.createElement('p');
    descripcion.className = 'admin-disciplina-descripcion';
    descripcion.textContent = disciplina.descripcion;

    // Beneficio con su icono.
    const beneficio = document.createElement('p');
    beneficio.className = 'admin-tarjeta-beneficio';

    const iconoElemento = document.createElement('img');
    iconoElemento.src = './assets/icon/' + icono + '.svg';
    iconoElemento.alt = icono;

    beneficio.append(
        iconoElemento,
        document.createTextNode(' Beneficio: ' + disciplina.beneficio),
    );

    const datos = document.createElement('div');
    datos.className = 'admin-tarjeta-datos';

    datos.append(
        crearDato('Imagen', imagen),
        crearDato('Icono', icono),
    );

    // Botones para editar o eliminar la disciplina.
    const acciones = document.createElement('div');
    acciones.className = 'admin-tarjeta-acciones';

    const editar = document.createElement('button');
    editar.className = 'admin-boton admin-boton-secundario';
    editar.type = 'button';
    editar.dataset.editar = disciplina.id;
    editar.textContent = 'EDITAR';

    const eliminar = document.createElement('button');
    eliminar.className = 'admin-boton admin-boton-peligro';
    eliminar.type = 'button';
    eliminar.dataset.eliminar = disciplina.id;
    eliminar.textContent = 'ELIMINAR';

    acciones.append(editar, eliminar);

    tarjeta.append(
        imagenTarjeta,
        cabecera,
        descripcion,
        beneficio,
        datos,
        acciones,
    );

    return tarjeta;
};

const buscarDisciplina = (id) => {
    const disciplinas = leerDisciplinas();

    for (const disciplina of disciplinas) {
        if (disciplina.id === id) return disciplina;
    }

    return null;
};

const mostrarFormulario = (disciplina) => {
    const formulario = document.getElementById('form-disciplina');
    const error = document.getElementById('error-disciplina');
    if (formulario === null) return;

    rellenarIconos();
    formulario.reset();
    error.textContent = '';

    if (disciplina === null) {
        formulario.querySelector('[name="id"]').value = '';
        formulario.querySelector('[name="icono"]').value = 'electric';
    } else {
        formulario.querySelector('[name="id"]').value = disciplina.id;
        formulario.querySelector('[name="nombre"]').value = disciplina.nombre;
        formulario.querySelector('[name="beneficio"]').value =
            disciplina.beneficio;
        formulario.querySelector('[name="icono"]').value = disciplina.icono;
        formulario.querySelector('[name="imagen"]').value = disciplina.imagen;
        formulario.querySelector('[name="descripcion"]').value =
            disciplina.descripcion;
    }

    formulario.hidden = false;
    formulario.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const ocultarFormulario = () => {
    const formulario = document.getElementById('form-disciplina');
    const error = document.getElementById('error-disciplina');
    if (formulario === null) return;

    formulario.reset();
    formulario.hidden = true;
    error.textContent = '';
};

const leerFormulario = (formulario) => {
    return {
        nombre: valorCampo(formulario, 'nombre'),
        descripcion: valorCampo(formulario, 'descripcion'),
        beneficio: valorCampo(formulario, 'beneficio'),
        icono: valorCampo(formulario, 'icono'),
        imagen: valorCampo(formulario, 'imagen'),
    };
};

const validarFormulario = (datos) => {
    if (datos.nombre === '') return 'Escribe el nombre de la disciplina.';
    if (datos.beneficio === '') return 'Escribe el beneficio.';
    if (datos.icono === '') return 'Selecciona un icono.';
    if (datos.imagen === '') return 'Escribe la ruta o URL de la imagen.';
    if (datos.descripcion === '') return 'Escribe la descripción.';
    return '';
};

export const renderizarAdminDisciplinas = () => {
    const contenedor = document.getElementById('lista-disciplinas-admin');
    if (contenedor === null) return;

    rellenarIconos();

    const disciplinas = leerDisciplinas();

    contenedor.textContent = '';

    if (disciplinas.length === 0) {
        const vacio = document.createElement('p');
        vacio.className = 'admin-vacio';
        vacio.textContent =
            'Todavía no hay disciplinas. Usa el botón NUEVA DISCIPLINA.';
        contenedor.append(vacio);
    } else {
        for (const disciplina of disciplinas) {
            contenedor.append(crearTarjeta(disciplina));
        }
    }

    const botonesEditar = contenedor.querySelectorAll('[data-editar]');
    for (const boton of botonesEditar) {
        boton.addEventListener('click', () => {
            const disciplina = buscarDisciplina(Number(boton.dataset.editar));
            if (disciplina !== null) mostrarFormulario(disciplina);
        });
    }

    const botonesEliminar = contenedor.querySelectorAll('[data-eliminar]');
    for (const boton of botonesEliminar) {
        boton.addEventListener('click', () => {
            const id = Number(boton.dataset.eliminar);
            const seguro = confirm(
                '¿Seguro que quieres eliminar esta disciplina?',
            );

            if (seguro) {
                eliminarDisciplina(id);
                renderizarAdminDisciplinas();
            }
        });
    }
};

export const iniciarAdminDisciplinas = () => {
    const formulario = document.getElementById('form-disciplina');
    const botonNuevo = document.getElementById('nueva-disciplina');
    const botonCancelar = document.getElementById('cancelar-disciplina');
    const error = document.getElementById('error-disciplina');

    if (formulario === null || botonNuevo === null) return;

    rellenarIconos();

    botonNuevo.addEventListener('click', () => {
        mostrarFormulario(null);
    });

    if (botonCancelar !== null) {
        botonCancelar.addEventListener('click', ocultarFormulario);
    }

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();

        const datos = leerFormulario(formulario);
        const mensaje = validarFormulario(datos);

        if (mensaje !== '') {
            error.textContent = mensaje;
            return;
        }

        const id = Number(formulario.querySelector('[name="id"]').value);

        if (id > 0) actualizarDisciplina(id, datos);
        else agregarDisciplina(datos);

        ocultarFormulario();
        renderizarAdminDisciplinas();
    });

    renderizarAdminDisciplinas();
};
