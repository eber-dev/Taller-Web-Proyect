const secciones = document.querySelectorAll('.encabezado > nav button');

// Marca un botón del menú como seleccionado (también se usa desde index.js).
export const marcarSeleccion = (boton) => {
    secciones.forEach((p) => {
        p.classList.remove('seleccionado');
        p.removeAttribute('aria-current');
    });
    boton.classList.add('seleccionado');
    boton.setAttribute('aria-current', 'page');
};

secciones.forEach((e) => {
    e.addEventListener('click', () => marcarSeleccion(e));
});
