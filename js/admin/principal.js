// Punto de entrada del panel administrativo.
// Une el acceso, las pestañas y las tres vistas: horarios, disciplinas y reservas.

import { iniciarTema } from '../tema.js';
import { iniciarAcceso } from './auth.js';
import { iniciarAdminHorarios, renderizarAdminHorarios } from './horarios.js';
import {
    iniciarAdminDisciplinas,
    renderizarAdminDisciplinas,
} from './disciplinas.js';
import { iniciarAdminReservas, renderizarAdminReservas } from './reservas.js';

let panelIniciado = false;

const mostrarVista = (nombre) => {
    const vistas = ['horarios', 'disciplinas', 'reservas'];

    for (const vista of vistas) {
        const seccion = document.getElementById('vista-' + vista);
        if (seccion !== null) seccion.hidden = vista !== nombre;
    }

    const botones = document.querySelectorAll('.admin-tab');
    for (const boton of botones) {
        if (boton.dataset.vista === nombre) boton.classList.add('activo');
        else boton.classList.remove('activo');
    }

    if (nombre === 'horarios') renderizarAdminHorarios();
    if (nombre === 'disciplinas') renderizarAdminDisciplinas();
    if (nombre === 'reservas') renderizarAdminReservas();
};

const iniciarPestanas = () => {
    const botones = document.querySelectorAll('.admin-tab');

    for (const boton of botones) {
        boton.addEventListener('click', () => {
            mostrarVista(boton.dataset.vista);
        });
    }
};

const iniciarPanel = () => {
    if (!panelIniciado) {
        panelIniciado = true;
        iniciarAdminHorarios();
        iniciarAdminDisciplinas();
        iniciarAdminReservas();
        iniciarPestanas();
    }

    mostrarVista('horarios');
};

iniciarTema();
iniciarAcceso(iniciarPanel, () => {});
