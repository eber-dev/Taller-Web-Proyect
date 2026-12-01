// ============================================================
// PLANTILLAS <template>
// El HTML de tarjetas, filas y formularios está en los archivos .html,
// dentro de etiquetas <template> (el navegador no las muestra).
// Aquí las copiamos y rellenamos sus huecos.
//
// Los huecos se marcan en el HTML así:   <h1 data-campo="nombre"></h1>
// y se rellenan desde JS así:            ponerTexto(tarjeta, 'nombre', 'KARATE DO');
// ============================================================

// Devuelve una copia de lo que hay dentro de <template id="...">.
export const clonarPlantilla = (id) => {
    const plantilla = document.getElementById(id);
    return plantilla.content.firstElementChild.cloneNode(true);
};

// Escribe un texto en el hueco data-campo="nombreDelCampo".
// textContent muestra el texto tal cual (no lo interpreta como HTML).
export const ponerTexto = (elemento, nombreDelCampo, texto) => {
    elemento.querySelector('[data-campo="' + nombreDelCampo + '"]').textContent = texto;
};

// Lo usa reservas.js, que todavía arma su HTML con texto:
// convierte < > & " ' en texto seguro.
export const escapar = (texto) =>
    String(texto)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
