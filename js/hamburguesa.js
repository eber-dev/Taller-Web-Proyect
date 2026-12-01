const menuHamburguesa = document.querySelector('.menu-hamburguesa');
const nav = document.querySelector('.encabezado > nav');
const secciones = document.querySelectorAll('.encabezado > nav button');

const abrirMenu = (abrir) => {
    nav.classList.toggle('menu-abierto', abrir);
    menuHamburguesa.setAttribute('aria-expanded', String(abrir));
    menuHamburguesa.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
};

menuHamburguesa.addEventListener('click', () => {
    abrirMenu(!nav.classList.contains('menu-abierto'));
});

secciones.forEach((boton) => {
    boton.addEventListener('click', () => abrirMenu(false));
});

// Se cierra con Escape o al hacer clic fuera del encabezado.
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('menu-abierto')) {
        abrirMenu(false);
        menuHamburguesa.focus();
    }
});

document.addEventListener('click', (e) => {
    if (nav.classList.contains('menu-abierto') && !e.target.closest('.encabezado')) {
        abrirMenu(false);
    }
});
