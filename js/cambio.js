import { enlazarReservas } from './reservas.js';

const contenido = document.getElementById('contenido');

export async function cargarmodulo(pagina) {
    const promesa = await fetch(`./pages/${pagina}.html`);
    const modulo = await promesa.text();

    contenido.innerHTML = modulo;
    enlazarReservas();

    // Los elementos con data-anio muestran el año actual.
    for (const elemento of contenido.querySelectorAll('[data-anio]')) {
        elemento.textContent = new Date().getFullYear();
    }

    window.scrollTo(0, 0);
}
