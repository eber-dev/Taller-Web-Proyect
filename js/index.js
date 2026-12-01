import { cargarmodulo } from './cambio.js';
import { marcarSeleccion } from './navegacion.js';
import './hamburguesa.js';
import { iniciarTema } from './tema.js';
import { iniciarHorario, prepararFiltro } from './renderizarhorario.js';
import { iniciarTest } from './test.js';
import { iniciarTutorial } from './tutorial.js';
import { abrirReserva } from './reservas.js';
import { iniciarServicios } from './servicios.js';
import { iniciarMapa } from './mapa.js';
import { notificar } from './avisos.js';
// Nota: los formularios de crear/editar no están en la web pública,
// solo en el panel de administración (admin.html + js/admin.js).

const inicio = document.querySelector('.inicio');
const nosotros = document.querySelector('.nosotros');
const servicios = document.querySelector('.servicios');
const horarios = document.querySelector('.horarios');
const test = document.querySelector('.test');
const gratis = document.querySelector('.gratis > button:last-child');

const mostrarNosotros = async () => {
    await cargarmodulo('nosotros');
    iniciarMapa();
};

inicio.addEventListener('click', () => {
    cargarmodulo('inicio');
});

nosotros.addEventListener('click', mostrarNosotros);

servicios.addEventListener('click', async () => {
    await cargarmodulo('servicios');
    iniciarServicios();
});

horarios.addEventListener('click', async () => {
    await cargarmodulo('horarios');
    iniciarHorario();
});

// Abre Horarios ya filtrado por una disciplina.
const verHorariosDe = (disciplina) => {
    prepararFiltro(disciplina);
    horarios.click();
};

document.getElementById('contenido').addEventListener('click', (e) => {
    if (e.target.classList.contains('secundario')) {
        servicios.click();
    }
    // «Conocer disciplina» en Servicios → horarios de esa disciplina.
    const conocer = e.target.closest('.disciplina_info > button');
    if (conocer) {
        verHorariosDe(conocer.parentElement.querySelector('h1').textContent);
    }
    if (e.target.classList.contains('btn-reglamento')) {
        document.querySelector('.reglamento-modal').showModal();
    }
    if (
        e.target.classList.contains('reglamento-cerrar') ||
        e.target.classList.contains('reglamento-modal')
    ) {
        document.querySelector('.reglamento-modal').close();
    }
});

gratis.addEventListener('click', () => {
    abrirReserva('formulario', 0);
});

// El logo lleva al inicio.
document.querySelector('.marca').addEventListener('click', () => inicio.click());

// Pie de página: «Contacto» y el icono de ubicación llevan al mapa.
const irAUbicacion = async () => {
    marcarSeleccion(nosotros);
    seleccionAnterior = nosotros;
    await mostrarNosotros();
    document.getElementById('ubicacion').scrollIntoView({ behavior: 'smooth' });
};

for (const enlace of document.querySelectorAll('[data-ir="ubicacion"]')) {
    enlace.addEventListener('click', irAUbicacion);
}

// Botón de compartir: copia la dirección de la página.
document.querySelector('[data-compartir]').addEventListener('click', () => {
    navigator.clipboard.writeText(location.href);
    notificar('Enlace copiado. ¡Ya puedes compartirlo!');
});

// Año actual en el pie de página.
for (const elemento of document.querySelectorAll('[data-anio]')) {
    elemento.textContent = new Date().getFullYear();
}

// Sombra en el encabezado cuando se baja por la página.
const encabezado = document.querySelector('.encabezado');
window.addEventListener('scroll', () => {
    encabezado.classList.toggle('con-sombra', window.scrollY > 8);
});

test.addEventListener('click', async () => {
    if (document.querySelector('.test-modal')) return;
    const respuesta = await fetch('./pages/test.html');
    if (!respuesta.ok) return;
    if (document.querySelector('.test-modal')) return;
    const contenedor = document.createElement('div');
    contenedor.innerHTML = await respuesta.text();
    if (document.querySelector('.test-modal')) return;
    const dialogo = contenedor.firstElementChild;
    document.body.append(dialogo);
    iniciarTest(
        dialogo,
        () => {
            dialogo.remove();
            if (test.classList.contains('seleccionado')) {
                test.classList.remove('seleccionado');
                test.removeAttribute('aria-current');
                if (seleccionAnterior?.isConnected) marcarSeleccion(seleccionAnterior);
            }
        },
        (quiereReservar, disciplina) => {
            if (quiereReservar) {
                abrirReserva('formulario', 0);
            } else {
                verHorariosDe(disciplina);
            }
        },
    );
});
// El módulo de navegación marca el test antes de su apertura.
let seleccionAnterior = inicio;
document
    .querySelectorAll('.encabezado > nav button:not(.test)')
    .forEach((boton) => {
        boton.addEventListener('click', () => {
            seleccionAnterior = boton;
        });
    });
cargarmodulo('inicio');
iniciarTutorial();
iniciarTema();
