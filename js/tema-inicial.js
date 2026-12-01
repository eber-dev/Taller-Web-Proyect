// Aplica el tema guardado (claro u oscuro) antes de que se vea la página,
// para que no parpadee. Por eso se carga en el <head> como script normal.
const temaGuardado = localStorage.getItem('tema');

if (temaGuardado) {
    document.documentElement.dataset.tema = temaGuardado;
} else if (matchMedia('(prefers-color-scheme: light)').matches) {
    document.documentElement.dataset.tema = 'claro';
} else {
    document.documentElement.dataset.tema = 'oscuro';
}
