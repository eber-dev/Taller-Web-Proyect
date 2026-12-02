import { cargarmodulo } from './cambio.js';
import './navegacion.js';
import './hamburguesa.js';
import { iniciarTema } from './tema.js';
import { iniciarHorario } from './renderizarhorario.js';
import { iniciarServicios } from './renderizarservicios.js';
import { iniciarTest } from './test.js';
import { iniciarTutorial } from './tutorial.js';
import { abrirReserva } from './reservas.js';

// Selectores guardados en variables para no repetirlos dentro de cada evento.
const inicio = document.querySelector('.inicio');
const nosotros = document.querySelector('.nosotros');
const servicios = document.querySelector('.servicios');
const horarios = document.querySelector('.horarios');
const test = document.querySelector('.test');
const gratis = document.querySelector('.gratis > button:last-child');
const contenido = document.getElementById('contenido');
const botonesNavegacion = document.querySelectorAll(
    '.encabezado > nav button:not(.test)',
);

// El reglamento y el test se cargan después, por eso se guardan aparte.
let reglamentoModal = null;
let testModal = null;

// Busca el modal del reglamento solo cuando hace falta y guarda la referencia.
const obtenerReglamento = () => {
    if (reglamentoModal !== null && !reglamentoModal.isConnected) {
        reglamentoModal = null;
    }

    if (reglamentoModal === null) {
        reglamentoModal = document.querySelector('.reglamento-modal');
    }

    return reglamentoModal;
};

let seleccionAnterior = inicio;

inicio.addEventListener('click', () => {
    cargarmodulo('inicio');
});

nosotros.addEventListener('click', () => {
    cargarmodulo('nosotros');
});

servicios.addEventListener('click', async () => {
    await cargarmodulo('servicios');
    iniciarServicios();
});

contenido.addEventListener('click', (e) => {
    if (e.target.classList.contains('secundario')) {
        servicios.click();
    }

    if (e.target.classList.contains('btn-reglamento')) {
        const modal = obtenerReglamento();
        if (modal !== null) modal.showModal();
    }

    if (
        e.target.classList.contains('reglamento-cerrar') ||
        e.target.classList.contains('reglamento-modal')
    ) {
        const modal = obtenerReglamento();
        if (modal !== null) modal.close();
    }
});

horarios.addEventListener('click', async () => {
    await cargarmodulo('horarios');
    iniciarHorario();
});

gratis.addEventListener('click', () => {
    abrirReserva(0);
});

test.addEventListener('click', async () => {
    if (testModal !== null && testModal.isConnected) return;

    const respuesta = await fetch('./pages/test.html');
    if (!respuesta.ok) return;
    if (testModal !== null && testModal.isConnected) return;

    const contenedor = document.createElement('div');
    contenedor.innerHTML = await respuesta.text();
    if (testModal !== null && testModal.isConnected) return;

    const dialogo = contenedor.firstElementChild;
    document.body.append(dialogo);
    testModal = dialogo;

    iniciarTest(
        dialogo,
        () => {
            dialogo.remove();
            testModal = null;
            if (test.classList.contains('seleccionado')) {
                test.classList.remove('seleccionado');
                if (seleccionAnterior?.isConnected)
                    seleccionAnterior.classList.add('seleccionado');
            }
        },
        (quiereReservar) => {
            if (quiereReservar) {
                abrirReserva(0);
            } else {
                horarios.click();
            }
        },
    );
});

// El módulo de navegación marca el test antes de su apertura.
for (const boton of botonesNavegacion) {
    boton.addEventListener('click', () => {
        seleccionAnterior = boton;
    });
}

cargarmodulo('inicio');
iniciarTutorial();
iniciarTema();
