// Avisos breves que aparecen abajo y desaparecen solos (toasts).
// El contenedor <div class="avisos"> está en index.html y en admin.html.

const DURACION = 3500; // milisegundos que se ve cada aviso

export const notificar = (texto) => {
    const zona = document.querySelector('.avisos');
    if (!zona) return;

    const aviso = document.createElement('div');
    aviso.className = 'aviso';
    aviso.textContent = texto;
    zona.append(aviso);

    setTimeout(() => {
        aviso.classList.add('saliendo'); // el CSS lo desvanece
        setTimeout(() => aviso.remove(), 250);
    }, DURACION);
};
