const CLAVE = 'tema';
const raiz = document.documentElement;
const boton = document.querySelector('.tema-toggle');

// Los iconos (sol y luna) están en index.html y el CSS muestra el que toca.
// Aquí solo se cambia el tema y el texto que leen los lectores de pantalla.
function aplicar(tema) {
    raiz.dataset.tema = tema;
    const texto = tema === 'claro' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro';
    boton.setAttribute('aria-label', texto);
    boton.title = texto;
}

export function iniciarTema() {
    aplicar(raiz.dataset.tema || 'oscuro');

    boton.addEventListener('click', () => {
        const nuevo = raiz.dataset.tema === 'claro' ? 'oscuro' : 'claro';
        aplicar(nuevo);
        try {
            localStorage.setItem(CLAVE, nuevo);
        } catch {}
    });
}
