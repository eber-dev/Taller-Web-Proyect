// Vista de reservas del panel: muestra quién reservó cada clase.

import { leerReservas, eliminarReservaPorIndice } from '../almacen.js';

let filtroDisciplina = 'TODAS';

const valorTexto = (valor) => {
    if (valor === undefined || valor === null || valor === '') {
        return 'No registrado';
    }
    return valor;
};

const obtenerDisciplinas = (reservas) => {
    const disciplinas = [];

    for (const reserva of reservas) {
        let existe = false;

        for (const disciplina of disciplinas) {
            if (disciplina === reserva.disciplina) existe = true;
        }

        if (!existe && reserva.disciplina) {
            disciplinas.push(reserva.disciplina);
        }
    }

    return disciplinas;
};

const renderizarFiltros = (reservas) => {
    const contenedor = document.getElementById('filtros-reservas');
    if (contenedor === null) return;

    const disciplinas = obtenerDisciplinas(reservas);

    let filtroExiste = filtroDisciplina === 'TODAS';
    for (const disciplina of disciplinas) {
        if (disciplina === filtroDisciplina) filtroExiste = true;
    }
    if (!filtroExiste) filtroDisciplina = 'TODAS';

    contenedor.textContent = '';

    const botonTodas = document.createElement('button');
    botonTodas.className = 'admin-filtro';
    botonTodas.type = 'button';
    botonTodas.dataset.disciplina = 'TODAS';
    botonTodas.textContent = 'TODAS';
    contenedor.append(botonTodas);

    for (const disciplina of disciplinas) {
        const boton = document.createElement('button');
        boton.className = 'admin-filtro';
        boton.type = 'button';
        boton.dataset.disciplina = disciplina;
        boton.textContent = disciplina;
        contenedor.append(boton);
    }

    const botonesFiltro = contenedor.querySelectorAll('.admin-filtro');
    for (const boton of botonesFiltro) {
        if (boton.dataset.disciplina === filtroDisciplina) {
            boton.classList.add('activo');
        }

        boton.addEventListener('click', () => {
            filtroDisciplina = boton.dataset.disciplina;
            renderizarAdminReservas();
        });
    }
};

const agruparReservas = (reservas) => {
    const grupos = [];

    for (let i = 0; i < reservas.length; i++) {
        const reserva = reservas[i];
        if (
            filtroDisciplina !== 'TODAS' &&
            reserva.disciplina !== filtroDisciplina
        ) {
            continue;
        }

        const disciplina = valorTexto(reserva.disciplina);
        const dia = valorTexto(reserva.dia);
        const horaInicio = valorTexto(reserva.horaInicio);
        const horaFin = valorTexto(reserva.horaFin);
        const clave = `${disciplina}|${dia}|${horaInicio}|${horaFin}`;

        let grupo = null;
        for (const actual of grupos) {
            if (actual.clave === clave) grupo = actual;
        }

        if (grupo === null) {
            grupo = {
                clave: clave,
                disciplina: disciplina,
                dia: dia,
                horaInicio: horaInicio,
                horaFin: horaFin,
                items: [],
            };
            grupos.push(grupo);
        }

        grupo.items.push({ reserva: reserva, indice: i });
    }

    return grupos;
};

const crearGrupo = (grupo) => {
    const contenedorGrupo = document.createElement('article');
    contenedorGrupo.className = 'admin-reserva-grupo';

    const cabecera = document.createElement('header');
    cabecera.className = 'admin-reserva-grupo-cabecera';

    const bloqueTitulo = document.createElement('div');

    const titulo = document.createElement('h3');
    titulo.textContent = grupo.disciplina;

    const horario = document.createElement('p');
    horario.textContent =
        grupo.dia + ' · ' + grupo.horaInicio + ' - ' + grupo.horaFin;

    bloqueTitulo.append(titulo, horario);

    const cantidad = document.createElement('span');
    cantidad.className = 'admin-reserva-cantidad';
    cantidad.textContent = grupo.items.length + ' RESERVA(S)';

    cabecera.append(bloqueTitulo, cantidad);
    contenedorGrupo.append(cabecera);

    for (const item of grupo.items) {
        const reserva = item.reserva;

        const fila = document.createElement('div');
        fila.className = 'admin-reserva-item';

        const datos = document.createElement('div');
        datos.className = 'admin-reserva-datos';

        const nombre = document.createElement('strong');
        nombre.textContent = valorTexto(reserva.nombre);

        const correo = document.createElement('p');
        correo.textContent = 'Correo: ' + valorTexto(reserva.correo);

        const telefono = document.createElement('p');
        telefono.textContent = 'Celular: ' + valorTexto(reserva.telefono);

        const fecha = document.createElement('p');
        fecha.textContent = 'Reservado: ' + valorTexto(reserva.fecha);

        datos.append(nombre, correo, telefono, fecha);

        const acciones = document.createElement('div');
        acciones.className = 'admin-reserva-acciones';

        const eliminar = document.createElement('button');
        eliminar.className = 'admin-boton admin-boton-peligro';
        eliminar.type = 'button';
        eliminar.dataset.indice = item.indice;
        eliminar.textContent = 'ELIMINAR';

        acciones.append(eliminar);
        fila.append(datos, acciones);
        contenedorGrupo.append(fila);
    }

    return contenedorGrupo;
};

export const renderizarAdminReservas = () => {
    const contenedor = document.getElementById('lista-reservas-admin');
    const resumen = document.getElementById('resumen-reservas');
    if (contenedor === null) return;

    const reservas = leerReservas();

    if (resumen !== null) {
        resumen.textContent =
            reservas.length +
            ' reserva(s) registradas en este navegador.';
    }

    renderizarFiltros(reservas);

    const grupos = agruparReservas(reservas);

    contenedor.textContent = '';

    if (reservas.length === 0) {
        const vacio = document.createElement('p');
        vacio.className = 'admin-vacio';
        vacio.textContent =
            'Todavía no hay reservas guardadas en este navegador.';
        contenedor.append(vacio);
    } else if (grupos.length === 0) {
        const vacio = document.createElement('p');
        vacio.className = 'admin-vacio';
        vacio.textContent =
            'No hay reservas para la disciplina seleccionada.';
        contenedor.append(vacio);
    } else {
        for (const grupo of grupos) {
            contenedor.append(crearGrupo(grupo));
        }
    }

    const botonesEliminar = contenedor.querySelectorAll('[data-indice]');
    for (const boton of botonesEliminar) {
        boton.addEventListener('click', () => {
            const indice = Number(boton.dataset.indice);
            const seguro = confirm(
                '¿Seguro que quieres eliminar esta reserva?',
            );

            if (seguro) {
                eliminarReservaPorIndice(indice);
                renderizarAdminReservas();
            }
        });
    }
};

export const iniciarAdminReservas = () => {
    renderizarAdminReservas();
};
