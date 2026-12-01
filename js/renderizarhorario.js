import { SECCIONES, obtenerHorarios, obtenerLocales } from './datos.js';
import { enlazarBotonesReservar } from './reservas.js';
import { clonarPlantilla, ponerTexto } from './plantillas.js';

// Página pública de Horarios: solo MUESTRA los datos.
// (Crear, editar y eliminar se hace en el panel admin.html.)
// El HTML de tarjetas y botones está en las plantillas de horarios.html.

let disciplinaSeleccionada = 'FULL';
let turnoSeleccionado = '1';
let localSeleccionado = 'TODOS';

// Cada grupo de días con su contenedor y su contador.
const grupos = [
    { nombre: SECCIONES[0].nombre, contenedor: '.filtrado1', contador: 'contador-1' },
    { nombre: SECCIONES[1].nombre, contenedor: '.filtrado2', contador: 'contador-2' },
    { nombre: SECCIONES[2].nombre, contenedor: '.filtrado3', contador: 'contador-3' },
];

// Desde Servicios o desde el test se puede abrir la página ya filtrada.
export const prepararFiltro = (nombre) => {
    disciplinaSeleccionada = nombre.toUpperCase();
    turnoSeleccionado = '1';
};

// Recorremos todos los horarios y guardamos solo los que cumplen los filtros.
export const filtrarHorarios = (horarios) => {
    const filtrados = [];
    for (const horario of horarios) {
        const coincideDisciplina = disciplinaSeleccionada === 'FULL' || horario.disciplina === disciplinaSeleccionada;
        const coincideLocal = localSeleccionado === 'TODOS' || horario.local === localSeleccionado;
        let coincideTurno = true;
        if (turnoSeleccionado === '2') coincideTurno = horario.turnoFiltro === 'MAÑANA';
        if (turnoSeleccionado === '3') coincideTurno = horario.turnoFiltro === 'TARDE / NOCHE';

        if (coincideDisciplina && coincideTurno && coincideLocal) {
            filtrados.push(horario);
        }
    }
    return filtrados;
};

// Lista de disciplinas que tienen al menos un horario (sin repetir).
const disciplinasConHorario = (horarios) => {
    const nombres = [];
    for (const horario of horarios) {
        if (!nombres.includes(horario.disciplina)) {
            nombres.push(horario.disciplina);
        }
    }
    return nombres;
};

// Crea la tarjeta de una clase a partir de la plantilla.
const crearTarjeta = (horario, hayVariosLocales) => {
    const tarjeta = clonarPlantilla('plantilla-horario');
    ponerTexto(tarjeta, 'disciplina', horario.disciplina);
    ponerTexto(tarjeta, 'modalidad', horario.modalidad);
    ponerTexto(tarjeta, 'hora', horario.horaInicio + ' - ' + horario.horaFin);
    ponerTexto(tarjeta, 'turno', horario.turnoFiltro);
    ponerTexto(tarjeta, 'iniciales', horario.iniciales);
    ponerTexto(tarjeta, 'instructor', horario.instructor);
    ponerTexto(tarjeta, 'cargo', horario.cargo);

    // Con varios locales, la tarjeta también dice en qué sede es la clase.
    if (hayVariosLocales) {
        ponerTexto(tarjeta, 'lugar', horario.local + ' · ' + horario.lugar);
    } else {
        ponerTexto(tarjeta, 'lugar', horario.lugar);
    }

    const boton = tarjeta.querySelector('[data-campo="boton"]');
    boton.textContent = horario.accionText;
    boton.dataset.id = horario.id;
    if (!horario.requiereReserva) {
        boton.classList.add('btn-libre');
        boton.disabled = true;
    }
    return tarjeta;
};

// Crea un botón de filtro a partir de la plantilla.
const crearBotonFiltro = (clase, valor, texto, activo) => {
    const boton = clonarPlantilla('plantilla-filtro');
    boton.classList.add(clase);
    boton.dataset.valor = valor;
    boton.textContent = texto;
    if (activo) boton.classList.add('activo');
    return boton;
};

// Botones de disciplinas: TODAS + una por cada disciplina con horario.
const pintarFiltroDisciplinas = (disciplinas) => {
    const contenedor = document.querySelector('.filtros-disciplina');
    contenedor.replaceChildren();
    contenedor.append(crearBotonFiltro('filtro_disciplina', 'FULL', 'TODAS', disciplinaSeleccionada === 'FULL'));
    for (const nombre of disciplinas) {
        contenedor.append(crearBotonFiltro('filtro_disciplina', nombre, nombre, disciplinaSeleccionada === nombre));
    }
    // Si venimos de una disciplina sin horarios, también mostramos su botón.
    if (disciplinaSeleccionada !== 'FULL' && !disciplinas.includes(disciplinaSeleccionada)) {
        contenedor.append(crearBotonFiltro('filtro_disciplina', disciplinaSeleccionada, disciplinaSeleccionada, true));
    }
};

// Botones de locales: solo se muestran si hay más de un local.
const pintarFiltroLocales = (locales) => {
    const bloque = document.querySelector('.bloque3');
    if (locales.length < 2) {
        bloque.hidden = true;
        return;
    }
    bloque.hidden = false;
    const contenedor = bloque.querySelector('.filtros-local');
    contenedor.replaceChildren();
    contenedor.append(crearBotonFiltro('filtro_local', 'TODOS', 'TODOS', localSeleccionado === 'TODOS'));
    for (const local of locales) {
        contenedor.append(crearBotonFiltro('filtro_local', local.nombre, local.nombre, localSeleccionado === local.nombre));
    }
};

// Botones de turno: ya están en el HTML, solo marcamos el activo.
const marcarTurno = () => {
    for (const boton of document.querySelectorAll('.filtro_horario')) {
        boton.classList.toggle('activo', boton.dataset.id === turnoSeleccionado);
    }
};

const renderizarHorarios = () => {
    const todos = obtenerHorarios();
    const locales = obtenerLocales();
    const disciplinas = disciplinasConHorario(todos);

    pintarFiltroDisciplinas(disciplinas);
    pintarFiltroLocales(locales);
    marcarTurno();

    // Totales de arriba
    let clasesPorSemana = 0;
    for (const horario of todos) {
        clasesPorSemana += horario.dias.length;
    }
    document.querySelector('[data-total="clases"]').textContent = clasesPorSemana;
    document.querySelector('[data-total="disciplinas"]').textContent = disciplinas.length;

    // Tarjetas de cada grupo de días, ordenadas por hora
    const filtrados = filtrarHorarios(todos);
    filtrados.sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));

    for (const grupo of grupos) {
        const contenedor = document.querySelector(grupo.contenedor);
        contenedor.replaceChildren();
        let cantidad = 0;
        for (const horario of filtrados) {
            if (horario.seccion === grupo.nombre) {
                contenedor.append(crearTarjeta(horario, locales.length > 1));
                cantidad++;
            }
        }
        if (cantidad === 0) {
            contenedor.append(clonarPlantilla('plantilla-grupo-vacio'));
        }
        document.getElementById(grupo.contador).textContent = cantidad + ' SESIONES DISPONIBLES';
    }

    // Si no hay ninguna clase, se esconden los grupos y se muestra un aviso.
    const vacio = document.querySelector('.horario-vacio');
    const hayClases = filtrados.length > 0;
    vacio.hidden = hayClases;
    for (const grupo of document.querySelectorAll('.horario-grupo')) {
        grupo.hidden = !hayClases;
    }
    if (!hayClases && !disciplinas.includes(disciplinaSeleccionada) && disciplinaSeleccionada !== 'FULL') {
        ponerTexto(vacio, 'titulo', disciplinaSeleccionada + ' AÚN NO TIENE HORARIOS');
        ponerTexto(vacio, 'texto', 'Muy pronto abriremos grupos. Mientras tanto, puedes probar otra disciplina.');
    } else {
        ponerTexto(vacio, 'titulo', 'NO HAY SESIONES CON ESTOS FILTROS');
        ponerTexto(vacio, 'texto', 'Prueba con otro turno o muestra todas las disciplinas.');
    }

    enlazarBotonesReservar();
};

export const iniciarHorario = () => {
    renderizarHorarios();

    // Un solo "escuchador" para todos los botones de filtro (delegación de eventos).
    document.querySelector('.horario3').addEventListener('click', (evento) => {
        const boton = evento.target;
        if (boton.classList.contains('filtro_disciplina')) disciplinaSeleccionada = boton.dataset.valor;
        if (boton.classList.contains('filtro_horario')) turnoSeleccionado = boton.dataset.id;
        if (boton.classList.contains('filtro_local')) localSeleccionado = boton.dataset.valor;
        renderizarHorarios();
    });

    document.querySelector('.vacio-todas').addEventListener('click', () => {
        disciplinaSeleccionada = 'FULL';
        turnoSeleccionado = '1';
        localSeleccionado = 'TODOS';
        renderizarHorarios();
    });
};
