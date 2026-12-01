import {
    SECCIONES,
    contarHorarios,
    eliminarDisciplina,
    eliminarHorario,
    eliminarLocal,
    exportarDatos,
    importarDatos,
    leerDatos,
    obtenerDisciplinas,
    obtenerHorarios,
    obtenerLocales,
    restablecerDatos,
} from './datos.js';
import { abrirFormularioDisciplina, abrirFormularioHorario, abrirFormularioLocal } from './formularios.js';
import { notificar } from './avisos.js';
import { clonarPlantilla, ponerTexto } from './plantillas.js';
import { avisar, confirmar } from './ventanas.js';

// ============================================================
// PANEL DE ADMINISTRACIÓN
// 1) Acceso con PIN
// 2) Menú con 4 secciones (cada una se dibuja con su plantilla)
// 3) Botones de crear, editar y eliminar
// 4) Exportar, importar y cerrar sesión
// ============================================================

// OJO: sin servidor, el PIN se comprueba en el navegador y cualquiera que
// lea este archivo lo puede ver. Evita que un visitante entre por error,
// pero NO es seguridad real (para eso haría falta un backend con Node.js).
const PIN_ADMIN = '2026';

const acceso = document.getElementById('acceso');
const panel = document.getElementById('panel');
const contenido = document.getElementById('panel-contenido');
let seccionActual = 'resumen';

// ============================================================
// 1) ACCESO
// ============================================================

const formularioAcceso = acceso.querySelector('form');
const errorPin = document.getElementById('pin-error');

formularioAcceso.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const pin = formularioAcceso.elements.pin.value.trim();

    if (pin === PIN_ADMIN) {
        // sessionStorage se borra al cerrar la pestaña.
        sessionStorage.setItem('adminActivo', 'si');
        mostrarPanel();
    } else {
        errorPin.textContent = 'PIN incorrecto. Inténtalo de nuevo.';
    }
});

formularioAcceso.elements.pin.addEventListener('input', () => {
    errorPin.textContent = '';
});

const mostrarPanel = () => {
    acceso.hidden = true;
    panel.hidden = false;
    irA('resumen');
};

const mostrarAcceso = () => {
    panel.hidden = true;
    acceso.hidden = false;
    formularioAcceso.elements.pin.value = '';
};

// ============================================================
// 2) SECCIONES
// ============================================================

// Dibuja la sección pedida y marca su botón en el menú.
const irA = (seccion) => {
    seccionActual = seccion;

    for (const boton of document.querySelectorAll('.panel-nav button')) {
        boton.classList.toggle('activo', boton.dataset.seccion === seccion);
    }

    if (seccion === 'resumen') pintarResumen();
    if (seccion === 'disciplinas') pintarDisciplinas();
    if (seccion === 'horarios') pintarHorarios();
    if (seccion === 'locales') pintarLocales();
};

document.querySelector('.panel-nav').addEventListener('click', (evento) => {
    if (evento.target.dataset.seccion) {
        irA(evento.target.dataset.seccion);
    }
});

// Prepara una fila de tabla a partir de su plantilla.
// Guardamos el tipo y el id en la fila para saber qué editar o eliminar.
const crearFila = (idPlantilla, tipo, id, textoBusqueda) => {
    const fila = clonarPlantilla(idPlantilla);
    fila.dataset.tipo = tipo;
    fila.dataset.id = id;
    fila.dataset.buscar = textoBusqueda.toLowerCase();
    return fila;
};

// Coloca una sección con sus filas. Si no hay filas, muestra el mensaje de "vacío".
const mostrarSeccion = (idPlantilla, filas) => {
    const seccion = clonarPlantilla(idPlantilla);
    for (const fila of filas) {
        seccion.querySelector('tbody').append(fila);
    }
    if (filas.length === 0) {
        seccion.querySelector('.tabla-contenedor').hidden = true;
        seccion.querySelector('.vacio').hidden = false;
    }
    contenido.replaceChildren(seccion);
};

// ---------- Resumen ----------

const pintarResumen = () => {
    const datos = leerDatos();

    let clasesPorSemana = 0;
    for (const horario of datos.horarios) {
        clasesPorSemana += horario.dias.length;
    }
    let salas = 0;
    for (const local of datos.locales) {
        salas += local.salas.length;
    }
    let visibles = 0;
    for (const disciplina of datos.disciplinas) {
        if (disciplina.enServicios) visibles++;
    }
    const reservas = JSON.parse(localStorage.getItem('reservasBushido')) || [];

    const resumen = clonarPlantilla('plantilla-resumen');
    ponerTexto(resumen, 'disciplinas', datos.disciplinas.length);
    ponerTexto(resumen, 'visibles', visibles);
    ponerTexto(resumen, 'horarios', datos.horarios.length);
    ponerTexto(resumen, 'clases', clasesPorSemana);
    ponerTexto(resumen, 'locales', datos.locales.length);
    ponerTexto(resumen, 'salas', salas);
    ponerTexto(resumen, 'reservas', reservas.length);
    contenido.replaceChildren(resumen);
};

// ---------- Disciplinas ----------

const pintarDisciplinas = () => {
    const filas = [];
    for (const disciplina of obtenerDisciplinas()) {
        const fila = crearFila('plantilla-fila-disciplina', 'disciplina', disciplina.id, disciplina.nombre + ' ' + disciplina.beneficio);
        fila.querySelector('[data-campo="imagen"]').src = disciplina.imagen;
        ponerTexto(fila, 'nombre', disciplina.nombre);
        ponerTexto(fila, 'beneficio', disciplina.beneficio);
        ponerTexto(fila, 'horarios', contarHorarios('disciplina', disciplina.nombre));

        const estado = fila.querySelector('[data-campo="estado"]');
        if (disciplina.enServicios) {
            estado.textContent = 'Visible';
            estado.classList.add('estado-si');
        } else {
            estado.textContent = 'Oculta';
        }
        filas.push(fila);
    }
    mostrarSeccion('plantilla-seccion-disciplinas', filas);
};

// ---------- Horarios ----------

const pintarHorarios = () => {
    const filas = [];
    // Recorremos los grupos de días en orden y, dentro de cada uno, por hora.
    for (const seccion of SECCIONES) {
        const horarios = obtenerHorarios().filter((h) => h.seccion === seccion.nombre);
        horarios.sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));

        for (const horario of horarios) {
            const busqueda = horario.disciplina + ' ' + horario.local + ' ' + horario.lugar + ' ' + horario.instructor;
            const fila = crearFila('plantilla-fila-horario', 'horario', horario.id, busqueda);
            ponerTexto(fila, 'disciplina', horario.disciplina);
            ponerTexto(fila, 'modalidad', horario.modalidad);
            ponerTexto(fila, 'hora', horario.horaInicio + ' - ' + horario.horaFin);
            ponerTexto(fila, 'dias', seccion.corto);
            ponerTexto(fila, 'sala', horario.lugar);
            ponerTexto(fila, 'local', horario.local);
            ponerTexto(fila, 'instructor', horario.instructor);
            filas.push(fila);
        }
    }
    mostrarSeccion('plantilla-seccion-horarios', filas);
};

// ---------- Locales ----------

const pintarLocales = () => {
    const filas = [];
    for (const local of obtenerLocales()) {
        const fila = crearFila('plantilla-fila-local', 'local', local.id, local.nombre + ' ' + local.direccion);
        ponerTexto(fila, 'nombre', local.nombre);
        ponerTexto(fila, 'direccion', local.direccion);
        ponerTexto(fila, 'total-salas', local.salas.length + ' salas');
        ponerTexto(fila, 'salas', local.salas.join(', '));
        ponerTexto(fila, 'horarios', contarHorarios('local', local.nombre));
        filas.push(fila);
    }
    mostrarSeccion('plantilla-seccion-locales', filas);
};

// ============================================================
// 3) CREAR, EDITAR Y ELIMINAR
// ============================================================

// Abre el formulario que toca. "elemento" es null si es nuevo.
const abrirFormulario = (tipo, elemento) => {
    if (tipo === 'disciplina') {
        abrirFormularioDisciplina(elemento, (guardada) => {
            notificar('Disciplina ' + guardada.nombre + ' guardada.');
            irA('disciplinas');
        });
    }
    if (tipo === 'horario') {
        abrirFormularioHorario(elemento, (guardado) => {
            notificar('Horario de ' + guardado.disciplina + ' guardado.');
            irA('horarios');
        });
    }
    if (tipo === 'local') {
        abrirFormularioLocal(elemento, (guardado) => {
            notificar('Local ' + guardado.nombre + ' guardado.');
            irA('locales');
        });
    }
};

const eliminar = (tipo, elemento) => {
    if (tipo === 'disciplina') {
        const clases = contarHorarios('disciplina', elemento.nombre);
        let mensaje = '¿Eliminar «' + elemento.nombre + '»?';
        if (clases > 0) {
            mensaje += ' También se eliminarán sus ' + clases + ' horarios.';
        }
        confirmar('ELIMINAR DISCIPLINA', mensaje, 'Eliminar', () => {
            eliminarDisciplina(elemento);
            notificar('Disciplina eliminada.');
            irA(seccionActual);
        });
    }

    if (tipo === 'horario') {
        const mensaje = '¿Eliminar la clase de «' + elemento.disciplina + '» de ' + elemento.horaInicio + ' a ' + elemento.horaFin + '?';
        confirmar('ELIMINAR HORARIO', mensaje, 'Eliminar', () => {
            eliminarHorario(elemento);
            notificar('Horario eliminado.');
            irA(seccionActual);
        });
    }

    if (tipo === 'local') {
        // Un local solo se puede eliminar si no es el último y no tiene clases.
        if (obtenerLocales().length === 1) {
            avisar('NO SE PUEDE ELIMINAR', 'Debe quedar al menos un local.');
            return;
        }
        if (contarHorarios('local', elemento.nombre) > 0) {
            avisar('NO SE PUEDE ELIMINAR', '«' + elemento.nombre + '» todavía tiene horarios. Muévelos a otro local o elimínalos primero.');
            return;
        }
        confirmar('ELIMINAR LOCAL', '¿Eliminar «' + elemento.nombre + '»?', 'Eliminar', () => {
            eliminarLocal(elemento);
            notificar('Local eliminado.');
            irA(seccionActual);
        });
    }
};

// Busca el elemento (disciplina, horario o local) por su id.
const buscarElemento = (tipo, id) => {
    let lista = [];
    if (tipo === 'disciplina') lista = obtenerDisciplinas();
    if (tipo === 'horario') lista = obtenerHorarios();
    if (tipo === 'local') lista = obtenerLocales();
    return lista.find((elemento) => elemento.id === id);
};

// Un solo "escuchador" para todos los botones del contenido (delegación de eventos).
contenido.addEventListener('click', (evento) => {
    const boton = evento.target;

    // Botones "+ Nuevo..." (tienen data-nuevo="disciplina", "horario" o "local")
    if (boton.dataset.nuevo) {
        abrirFormulario(boton.dataset.nuevo, null);
    }

    // Botón "Restablecer datos de ejemplo"
    if (boton.hasAttribute('data-restablecer')) {
        const mensaje = 'Se borrará todo lo creado o editado y la web volverá a los datos de ejemplo.';
        confirmar('RESTABLECER DATOS', mensaje, 'Restablecer', () => {
            restablecerDatos();
            notificar('Datos de ejemplo restablecidos.');
            irA(seccionActual);
        });
    }

    // Botones "Editar" y "Eliminar" de cada fila
    if (boton.dataset.accion) {
        const fila = boton.closest('tr');
        const tipo = fila.dataset.tipo;
        const elemento = buscarElemento(tipo, Number(fila.dataset.id));
        if (boton.dataset.accion === 'editar') abrirFormulario(tipo, elemento);
        if (boton.dataset.accion === 'eliminar') eliminar(tipo, elemento);
    }
});

// Buscador: oculta las filas que no contienen el texto escrito.
contenido.addEventListener('input', (evento) => {
    if (!evento.target.classList.contains('buscador')) return;

    const texto = evento.target.value.trim().toLowerCase();
    let visibles = 0;
    for (const fila of contenido.querySelectorAll('tbody tr')) {
        if (fila.dataset.buscar.includes(texto)) {
            fila.hidden = false;
            visibles++;
        } else {
            fila.hidden = true;
        }
    }
    contenido.querySelector('.tabla-sin-resultados').hidden = visibles > 0;
});

// ============================================================
// 4) EXPORTAR, IMPORTAR Y CERRAR SESIÓN
// ============================================================

// Exportar: crea un archivo .json con los datos y lo descarga.
const exportar = () => {
    const archivo = new Blob([exportarDatos()], { type: 'application/json' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = 'bushido-datos.json';
    enlace.click();
    notificar('Datos exportados.');
};

// Importar: lee el .json elegido y reemplaza los datos.
const selectorArchivo = document.getElementById('archivo-importar');
selectorArchivo.addEventListener('change', () => {
    const archivo = selectorArchivo.files[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = () => {
        const mensaje = 'Se reemplazarán todos los datos por los de «' + archivo.name + '».';
        confirmar('IMPORTAR DATOS', mensaje, 'Importar', () => {
            try {
                importarDatos(lector.result);
                notificar('Datos importados.');
                irA(seccionActual);
            } catch {
                avisar('NO SE PUDO IMPORTAR', 'El archivo no es una copia válida de los datos del panel.');
            }
        });
        selectorArchivo.value = ''; // para poder elegir el mismo archivo otra vez
    };
    lector.readAsText(archivo);
});

document.querySelector('.panel-herramientas').addEventListener('click', (evento) => {
    const herramienta = evento.target.dataset.herramienta;
    if (herramienta === 'exportar') exportar();
    if (herramienta === 'importar') selectorArchivo.click();
    if (herramienta === 'salir') {
        sessionStorage.removeItem('adminActivo');
        mostrarAcceso();
    }
});

// ---------- Al abrir la página ----------
if (sessionStorage.getItem('adminActivo') === 'si') {
    mostrarPanel();
} else {
    mostrarAcceso();
}
