import { obtenerDisciplinas } from './datos.js';
import { clonarPlantilla, ponerTexto } from './plantillas.js';

// Crea las tarjetas de la página Servicios a partir de los datos,
// usando la plantilla <template id="plantilla-disciplina"> de servicios.html.
export const iniciarServicios = () => {
    const contenedor = document.querySelector('.servicios2');

    for (const disciplina of obtenerDisciplinas()) {
        // Las disciplinas ocultas (enServicios = false) no se muestran.
        if (!disciplina.enServicios) continue;

        const tarjeta = clonarPlantilla('plantilla-disciplina');
        ponerTexto(tarjeta, 'nombre', disciplina.nombre);
        ponerTexto(tarjeta, 'descripcion', disciplina.descripcion);
        ponerTexto(tarjeta, 'beneficio', disciplina.beneficio);

        const imagen = tarjeta.querySelector('[data-campo="imagen"]');
        imagen.src = disciplina.imagen;
        imagen.alt = disciplina.nombre;
        tarjeta.querySelector('[data-campo="icono"]').src = './assets/icon/' + disciplina.icono;

        contenedor.append(tarjeta);
    }
};
