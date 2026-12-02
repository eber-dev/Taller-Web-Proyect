// Controla la contraseña local del panel administrativo.
// IMPORTANTE: cambia la contraseña en la constante CLAVE_ADMIN.

const CLAVE_ADMIN = 'bushido2024';
const CLAVE_SESION = 'accesoAdminBushido';

export const iniciarAcceso = (alEntrar, alSalir) => {
    const pantalla = document.getElementById('acceso-admin');
    const panel = document.getElementById('panel-admin');
    const formulario = document.getElementById('form-acceso');
    const error = document.getElementById('error-acceso');
    const botonSalir = document.getElementById('cerrar-sesion');

    const mostrarPanel = () => {
        pantalla.hidden = true;
        panel.hidden = false;
        error.textContent = '';
        alEntrar();
    };

    const mostrarAcceso = () => {
        pantalla.hidden = false;
        panel.hidden = true;
        formulario.querySelector('[name="clave"]').value = '';
        error.textContent = '';
    };

    let sesionActiva = false;
    try {
        sesionActiva = sessionStorage.getItem(CLAVE_SESION) === '1';
    } catch {
        sesionActiva = false;
    }

    if (sesionActiva) mostrarPanel();

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        const clave = formulario.querySelector('[name="clave"]').value.trim();

        if (clave !== CLAVE_ADMIN) {
            error.textContent = 'Contraseña incorrecta. Inténtalo de nuevo.';
            return;
        }

        try {
            sessionStorage.setItem(CLAVE_SESION, '1');
        } catch {
            // Si el navegador bloquea sessionStorage, el panel igual se abre.
        }

        mostrarPanel();
    });

    botonSalir.addEventListener('click', () => {
        try {
            sessionStorage.removeItem(CLAVE_SESION);
        } catch {
            // No pasa nada si el navegador bloquea sessionStorage.
        }

        mostrarAcceso();
        alSalir();
    });
};
