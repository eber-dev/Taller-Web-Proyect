import { clonarPlantilla, ponerTexto } from './plantillas.js';

// ============================================================
// VENTANAS MODALES DEL PANEL (<dialog>)
// El HTML está en admin.html: plantilla-ventana,
// plantilla-confirmar y plantilla-avisar.
// ============================================================

// Crea una ventana vacía con su título y la añade a la página.
// Después se mete el contenido en ventana.querySelector('.ventana-cuerpo').
export const crearVentana = (titulo, claseExtra) => {
    const ventana = clonarPlantilla('plantilla-ventana');
    ventana.querySelector('.ventana-titulo').textContent = titulo;
    ventana.setAttribute('aria-label', titulo);
    if (claseExtra) {
        ventana.classList.add(claseExtra);
    }

    // Botón X → cerrar.
    ventana.querySelector('.ventana-cerrar').addEventListener('click', () => {
        ventana.close();
    });

    // Cualquier botón con data-cancelar también cierra.
    ventana.addEventListener('click', (evento) => {
        if (evento.target.hasAttribute('data-cancelar')) {
            ventana.close();
        }
    });

    // Al cerrarse (también con Escape), la quitamos de la página.
    ventana.addEventListener('close', () => {
        ventana.remove();
    });

    document.body.append(ventana);
    return ventana;
};

// Pregunta antes de hacer algo. Si el usuario acepta, se ejecuta alAceptar().
// Ejemplo: confirmar('ELIMINAR', '¿Seguro?', 'Eliminar', () => { ...borrar... });
export const confirmar = (titulo, mensaje, textoBoton, alAceptar) => {
    const ventana = crearVentana(titulo, 'ventana-pequena');
    const contenido = clonarPlantilla('plantilla-confirmar');
    ponerTexto(contenido, 'mensaje', mensaje);
    ponerTexto(contenido, 'aceptar', textoBoton);

    contenido.querySelector('[data-campo="aceptar"]').addEventListener('click', () => {
        ventana.close();
        alAceptar();
    });

    ventana.querySelector('.ventana-cuerpo').append(contenido);
    ventana.showModal();
    // El foco empieza en "Cancelar" para no borrar algo sin querer.
    contenido.querySelector('[data-cancelar]').focus();
};

// Mensaje informativo con un solo botón «Entendido».
export const avisar = (titulo, mensaje) => {
    const ventana = crearVentana(titulo, 'ventana-pequena');
    const contenido = clonarPlantilla('plantilla-avisar');
    ponerTexto(contenido, 'mensaje', mensaje);
    ventana.querySelector('.ventana-cuerpo').append(contenido);
    ventana.showModal();
};
