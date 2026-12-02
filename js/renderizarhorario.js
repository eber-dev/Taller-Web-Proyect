import { leerHorarios } from './almacen.js';
import { enlazarBotonesReservar } from './reservas.js';
import { obtenerIniciales } from './utilidades.js';

let disciplinaSeleccionada = 'FULL';
let turnoSeleccionado = '1';

// Recorremos todos los objetos y guardamos solo los que cumplen ambos filtros.
export const filtrarHorarios = (horarios, disciplina, turno) => {
    const filtrados = [];

    for (const horario of horarios) {
        const coincideDisciplina =
            disciplina === 'FULL' ||
            String(horario.disciplina).includes(disciplina);

        let coincideTurno = true;
        if (turno === '2') coincideTurno = horario.turnoFiltro === 'MAÑANA';
        if (turno === '3') coincideTurno = horario.turnoFiltro === 'TARDE / NOCHE';

        if (coincideDisciplina && coincideTurno) filtrados.push(horario);
    }

    return filtrados;
};

const crearTarjeta = (horario) => {
    const claseBoton = horario.requiereReserva
        ? 'btn-reservar'
        : 'btn-reservar btn-libre';

    let iniciales = horario.iniciales;
    if (typeof iniciales !== 'string' || iniciales.trim() === '') {
        iniciales = obtenerIniciales(horario.instructor);
    }

    const tarjeta = document.createElement('div');
    tarjeta.className = 'carta-horario';

    // Etiquetas de disciplina y modalidad.
    const parteSuperior = document.createElement('div');
    parteSuperior.className = 'carta-top';

    const etiquetaDisciplina = document.createElement('span');
    etiquetaDisciplina.className = 'tag-disciplina';
    etiquetaDisciplina.textContent = horario.disciplina;

    const etiquetaModalidad = document.createElement('span');
    etiquetaModalidad.className = 'tag-modalidad';
    etiquetaModalidad.textContent = horario.modalidad;

    parteSuperior.append(etiquetaDisciplina, etiquetaModalidad);

    // Horario y lugar de la clase.
    const parteTiempo = document.createElement('div');
    parteTiempo.className = 'carta-tiempo';

    const titulo = document.createElement('h2');
    titulo.textContent = horario.horaInicio + ' - ' + horario.horaFin;

    const detalle = document.createElement('p');
    detalle.textContent =
        'TURNO ' + horario.turnoFiltro + ' · ' + horario.lugar;

    parteTiempo.append(titulo, detalle);

    // Instructor de la clase.
    const parteInstructor = document.createElement('div');
    parteInstructor.className = 'carta-instructor';

    const circuloIniciales = document.createElement('div');
    circuloIniciales.className = 'instructor-iniciales';
    circuloIniciales.textContent = iniciales;

    const infoInstructor = document.createElement('div');
    infoInstructor.className = 'instructor-info';

    const nombreInstructor = document.createElement('h4');
    nombreInstructor.textContent = horario.instructor;

    const cargoInstructor = document.createElement('p');
    cargoInstructor.textContent = horario.cargo;

    infoInstructor.append(nombreInstructor, cargoInstructor);
    parteInstructor.append(circuloIniciales, infoInstructor);

    // Botón de reserva de la clase.
    const boton = document.createElement('button');
    boton.className = claseBoton;
    boton.dataset.id = horario.id;
    boton.textContent = horario.accionText;

    tarjeta.append(parteSuperior, parteTiempo, parteInstructor, boton);

    return tarjeta;
};

// Agrupa los horarios por su sección sin perder el orden en que aparecen.
const agruparHorarios = (horarios) => {
    const grupos = [];

    for (const horario of horarios) {
        let grupo = null;

        for (const actual of grupos) {
            if (actual.nombre === horario.seccion) grupo = actual;
        }

        if (grupo === null) {
            grupo = { nombre: horario.seccion, horarios: [] };
            grupos.push(grupo);
        }

        grupo.horarios.push(horario);
    }

    return grupos;
};

const crearGrupo = (grupo) => {
    const contenedorGrupo = document.createElement('div');
    contenedorGrupo.className = 'horario-grupo';

    const cabecera = document.createElement('section');
    cabecera.className = 'grupo-header';

    const tituloGrupo = document.createElement('div');
    tituloGrupo.className = 'grupo-titulo';

    const cuadro = document.createElement('span');
    cuadro.className = 'cuadro-rojo';

    const nombre = document.createElement('h2');
    nombre.textContent = grupo.nombre;

    tituloGrupo.append(cuadro, nombre);

    const contador = document.createElement('span');
    contador.className = 'contador-sesiones';
    contador.textContent =
        grupo.horarios.length + ' SESIONES DISPONIBLES';

    cabecera.append(tituloGrupo, contador);

    const grid = document.createElement('div');
    grid.className = 'grid-cartas';

    for (const horario of grupo.horarios) {
        grid.append(crearTarjeta(horario));
    }

    contenedorGrupo.append(cabecera, grid);

    return contenedorGrupo;
};

// Saca las disciplinas que aparecen en los horarios para crear los filtros.
const obtenerDisciplinasDeHorarios = (horarios) => {
    const disciplinas = [];

    for (const horario of horarios) {
        let existe = false;

        for (const disciplina of disciplinas) {
            if (disciplina === horario.disciplina) existe = true;
        }

        if (!existe) disciplinas.push(horario.disciplina);
    }

    return disciplinas;
};

const renderizarFiltrosDisciplinas = (horarios) => {
    const contenedor = document.getElementById('filtros-disciplina');
    if (contenedor === null) return;

    const disciplinas = obtenerDisciplinasDeHorarios(horarios);

    contenedor.textContent = '';

    const botonTodas = document.createElement('button');
    botonTodas.className = 'filtro_disciplina';
    botonTodas.dataset.info = 'FULL';
    botonTodas.textContent = 'TODAS';
    contenedor.append(botonTodas);

    for (const disciplina of disciplinas) {
        const boton = document.createElement('button');
        boton.className = 'filtro_disciplina';
        boton.dataset.info = disciplina;
        boton.textContent = disciplina;
        contenedor.append(boton);
    }

    const botonesDisciplina = contenedor.querySelectorAll('.filtro_disciplina');
    for (const boton of botonesDisciplina) {
        boton.addEventListener('click', () => {
            disciplinaSeleccionada = boton.dataset.info;
            renderizarHorarios();
            actualizarBotonesActivos();
        });
    }
};

const actualizarTotales = (horarios) => {
    const totalClases = document.getElementById('total-clases');
    const totalDisciplinas = document.getElementById('total-disciplinas');

    if (totalClases !== null) {
        let cantidad = 0;
        for (const horario of horarios) {
            if (Array.isArray(horario.dias)) cantidad += horario.dias.length;
        }
        totalClases.textContent = cantidad;
    }

    if (totalDisciplinas !== null) {
        const disciplinas = obtenerDisciplinasDeHorarios(horarios);
        totalDisciplinas.textContent = disciplinas.length;
    }
};

const renderizarHorarios = () => {
    const horarios = leerHorarios();
    const contenedor = document.getElementById('grupos-horarios');
    if (contenedor === null) return;

    const horariosFiltrados = filtrarHorarios(
        horarios,
        disciplinaSeleccionada,
        turnoSeleccionado,
    );

    const grupos = agruparHorarios(horariosFiltrados);

    contenedor.textContent = '';

    if (grupos.length === 0) {
        const vacio = document.createElement('p');
        vacio.className = 'horarios-vacio';
        vacio.textContent = 'No hay sesiones disponibles con estos filtros.';
        contenedor.append(vacio);
    } else {
        for (const grupo of grupos) {
            contenedor.append(crearGrupo(grupo));
        }
    }

    actualizarTotales(horarios);
    enlazarBotonesReservar();
};

const actualizarBotonesActivos = () => {
    const botonesDisciplina = document.querySelectorAll('.filtro_disciplina');
    const botonesTurno = document.querySelectorAll('.filtro_horario');

    for (const boton of botonesDisciplina) {
        boton.classList.toggle(
            'activo',
            boton.dataset.info === disciplinaSeleccionada,
        );
    }

    for (const boton of botonesTurno) {
        boton.classList.toggle('activo', boton.dataset.id === turnoSeleccionado);
    }
};

export const iniciarHorario = () => {
    const horarios = leerHorarios();
    const disciplinas = obtenerDisciplinasDeHorarios(horarios);

    // Si el administrador eliminó la disciplina seleccionada, volvemos a TODAS.
    let disciplinaExiste = disciplinaSeleccionada === 'FULL';
    for (const disciplina of disciplinas) {
        if (disciplina === disciplinaSeleccionada) disciplinaExiste = true;
    }
    if (!disciplinaExiste) disciplinaSeleccionada = 'FULL';

    renderizarFiltrosDisciplinas(horarios);

    const botonesTurno = document.querySelectorAll('.filtro_horario');
    for (const boton of botonesTurno) {
        boton.addEventListener('click', () => {
            turnoSeleccionado = boton.dataset.id;
            renderizarHorarios();
            actualizarBotonesActivos();
        });
    }

    renderizarHorarios();
    actualizarBotonesActivos();
};
