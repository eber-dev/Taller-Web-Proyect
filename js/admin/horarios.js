// Vista de horarios del panel: crear, editar y eliminar clases.

import {
    leerHorarios,
    agregarHorario,
    actualizarHorario,
    eliminarHorario,
    leerDisciplinas,
} from '../almacen.js';
import { obtenerIniciales } from '../utilidades.js';

const agregarUnico = (lista, valor) => {
    if (valor === undefined || valor === null || valor === '') return;

    for (const item of lista) {
        if (item === valor) return;
    }

    lista.push(valor);
};

const valorCampo = (formulario, nombre) => {
    return formulario.querySelector(`[name="${nombre}"]`).value.trim();
};

const textoDias = (dias) => {
    if (!Array.isArray(dias) || dias.length === 0) return 'Sin días';

    let texto = '';
    for (let i = 0; i < dias.length; i++) {
        if (i > 0) texto += ' · ';
        texto += dias[i];
    }
    return texto;
};

// Crea una línea de datos con una etiqueta en negrita y su valor.
const crearDato = (etiqueta, valor) => {
    const linea = document.createElement('p');

    const negrita = document.createElement('strong');
    negrita.textContent = etiqueta + ':';

    linea.append(negrita, document.createTextNode(' ' + valor));
    return linea;
};

const rellenarDatalists = () => {
    const listaDisciplinas = document.getElementById(
        'lista-disciplinas-horario',
    );
    const listaSecciones = document.getElementById('lista-secciones-horario');
    const disciplinas = leerDisciplinas();
    const horarios = leerHorarios();

    const nombresDisciplinas = [];
    const nombresSecciones = [];

    for (const disciplina of disciplinas) {
        agregarUnico(nombresDisciplinas, disciplina.nombre);
    }

    for (const horario of horarios) {
        agregarUnico(nombresDisciplinas, horario.disciplina);
        agregarUnico(nombresSecciones, horario.seccion);
    }

    if (listaDisciplinas !== null) {
        listaDisciplinas.textContent = '';

        for (const disciplina of nombresDisciplinas) {
            const opcion = document.createElement('option');
            opcion.value = disciplina;
            listaDisciplinas.append(opcion);
        }
    }

    if (listaSecciones !== null) {
        listaSecciones.textContent = '';

        for (const seccion of nombresSecciones) {
            const opcion = document.createElement('option');
            opcion.value = seccion;
            listaSecciones.append(opcion);
        }
    }
};

const crearTarjeta = (horario) => {
    let iniciales = horario.iniciales;
    if (typeof iniciales !== 'string' || iniciales.trim() === '') {
        iniciales = obtenerIniciales(horario.instructor);
    }

    let reserva = 'ENTRADA LIBRE';
    if (horario.requiereReserva) reserva = 'CON RESERVA';

    const tarjeta = document.createElement('article');
    tarjeta.className = 'admin-tarjeta';

    // Cabecera con la disciplina, la modalidad y el turno.
    const cabecera = document.createElement('div');
    cabecera.className = 'admin-tarjeta-cabecera';

    const bloqueTitulo = document.createElement('div');

    const titulo = document.createElement('h3');
    titulo.textContent = horario.disciplina;

    const modalidad = document.createElement('span');
    modalidad.className = 'admin-tag-suave';
    modalidad.textContent = horario.modalidad;

    bloqueTitulo.append(titulo, modalidad);

    const turno = document.createElement('span');
    turno.className = 'admin-tag';
    turno.textContent = horario.turnoFiltro;

    cabecera.append(bloqueTitulo, turno);

    // Datos completos del horario.
    const datos = document.createElement('div');
    datos.className = 'admin-tarjeta-datos';

    datos.append(
        crearDato('Sección', horario.seccion),
        crearDato('Días', textoDias(horario.dias)),
        crearDato(
            'Horario',
            horario.horaInicio + ' - ' + horario.horaFin,
        ),
        crearDato('Lugar', horario.lugar),
        crearDato(
            'Instructor',
            horario.instructor + ' (' + iniciales + ')',
        ),
        crearDato('Cargo', horario.cargo),
        crearDato('Reserva', reserva),
    );

    // Botones para editar o eliminar el horario.
    const acciones = document.createElement('div');
    acciones.className = 'admin-tarjeta-acciones';

    const editar = document.createElement('button');
    editar.className = 'admin-boton admin-boton-secundario';
    editar.type = 'button';
    editar.dataset.editar = horario.id;
    editar.textContent = 'EDITAR';

    const eliminar = document.createElement('button');
    eliminar.className = 'admin-boton admin-boton-peligro';
    eliminar.type = 'button';
    eliminar.dataset.eliminar = horario.id;
    eliminar.textContent = 'ELIMINAR';

    acciones.append(editar, eliminar);

    tarjeta.append(cabecera, datos, acciones);

    return tarjeta;
};

const buscarHorario = (id) => {
    const horarios = leerHorarios();

    for (const horario of horarios) {
        if (horario.id === id) return horario;
    }

    return null;
};

const mostrarFormulario = (horario) => {
    const formulario = document.getElementById('form-horario');
    const error = document.getElementById('error-horario');
    if (formulario === null) return;

    formulario.reset();
    error.textContent = '';

    if (horario === null) {
        formulario.querySelector('[name="id"]').value = '';
        formulario.querySelector('[name="turnoFiltro"]').value = 'MAÑANA';
        formulario.querySelector('[name="requiereReserva"]').checked = true;
    } else {
        formulario.querySelector('[name="id"]').value = horario.id;
        formulario.querySelector('[name="disciplina"]').value =
            horario.disciplina;
        formulario.querySelector('[name="modalidad"]').value =
            horario.modalidad;
        formulario.querySelector('[name="seccion"]').value = horario.seccion;
        formulario.querySelector('[name="horaInicio"]').value =
            horario.horaInicio;
        formulario.querySelector('[name="horaFin"]').value = horario.horaFin;
        formulario.querySelector('[name="turnoFiltro"]').value =
            horario.turnoFiltro;
        formulario.querySelector('[name="lugar"]').value = horario.lugar;
        formulario.querySelector('[name="instructor"]').value =
            horario.instructor;
        formulario.querySelector('[name="cargo"]').value = horario.cargo;
        formulario.querySelector('[name="iniciales"]').value =
            horario.iniciales;
        formulario.querySelector('[name="accionText"]').value =
            horario.accionText;
        formulario.querySelector('[name="requiereReserva"]').checked =
            horario.requiereReserva === true;

        const checkboxes = formulario.querySelectorAll('input[name="dias"]');
        for (const checkbox of checkboxes) {
            checkbox.checked = false;

            if (Array.isArray(horario.dias)) {
                for (const dia of horario.dias) {
                    if (checkbox.value === dia) checkbox.checked = true;
                }
            }
        }
    }

    formulario.hidden = false;
    formulario.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const ocultarFormulario = () => {
    const formulario = document.getElementById('form-horario');
    const error = document.getElementById('error-horario');
    if (formulario === null) return;

    formulario.reset();
    formulario.hidden = true;
    error.textContent = '';
};

const leerFormulario = (formulario) => {
    const dias = [];
    const checkboxes = formulario.querySelectorAll(
        'input[name="dias"]:checked',
    );

    for (const checkbox of checkboxes) {
        dias.push(checkbox.value);
    }

    const instructor = valorCampo(formulario, 'instructor');
    let iniciales = valorCampo(formulario, 'iniciales');
    if (iniciales === '') iniciales = obtenerIniciales(instructor);

    return {
        disciplina: valorCampo(formulario, 'disciplina'),
        modalidad: valorCampo(formulario, 'modalidad'),
        seccion: valorCampo(formulario, 'seccion'),
        dias: dias,
        horaInicio: valorCampo(formulario, 'horaInicio'),
        horaFin: valorCampo(formulario, 'horaFin'),
        turnoFiltro: valorCampo(formulario, 'turnoFiltro'),
        lugar: valorCampo(formulario, 'lugar'),
        instructor: instructor,
        cargo: valorCampo(formulario, 'cargo'),
        iniciales: iniciales,
        accionText: valorCampo(formulario, 'accionText'),
        requiereReserva: formulario.querySelector('[name="requiereReserva"]')
            .checked,
    };
};

const validarFormulario = (datos) => {
    if (datos.disciplina === '') return 'Escribe la disciplina.';
    if (datos.modalidad === '') return 'Escribe la modalidad.';
    if (datos.seccion === '') return 'Escribe la sección o grupo.';
    if (datos.dias.length === 0) return 'Selecciona al menos un día.';
    if (datos.horaInicio === '') return 'Escribe la hora de inicio.';
    if (datos.horaFin === '') return 'Escribe la hora de fin.';
    if (datos.horaInicio >= datos.horaFin) {
        return 'La hora de fin debe ser mayor que la hora de inicio.';
    }
    if (datos.lugar === '') return 'Escribe el lugar.';
    if (datos.instructor === '') return 'Escribe el instructor.';
    if (datos.cargo === '') return 'Escribe el cargo del instructor.';
    return '';
};

export const renderizarAdminHorarios = () => {
    const contenedor = document.getElementById('lista-horarios-admin');
    if (contenedor === null) return;

    rellenarDatalists();

    const horarios = leerHorarios();

    contenedor.textContent = '';

    if (horarios.length === 0) {
        const vacio = document.createElement('p');
        vacio.className = 'admin-vacio';
        vacio.textContent =
            'Todavía no hay horarios. Usa el botón NUEVO HORARIO.';
        contenedor.append(vacio);
    } else {
        for (const horario of horarios) {
            contenedor.append(crearTarjeta(horario));
        }
    }

    const botonesEditar = contenedor.querySelectorAll('[data-editar]');
    for (const boton of botonesEditar) {
        boton.addEventListener('click', () => {
            const horario = buscarHorario(Number(boton.dataset.editar));
            if (horario !== null) mostrarFormulario(horario);
        });
    }

    const botonesEliminar = contenedor.querySelectorAll('[data-eliminar]');
    for (const boton of botonesEliminar) {
        boton.addEventListener('click', () => {
            const id = Number(boton.dataset.eliminar);
            const seguro = confirm(
                '¿Seguro que quieres eliminar este horario?',
            );

            if (seguro) {
                eliminarHorario(id);
                renderizarAdminHorarios();
            }
        });
    }
};

export const iniciarAdminHorarios = () => {
    const formulario = document.getElementById('form-horario');
    const botonNuevo = document.getElementById('nuevo-horario');
    const botonCancelar = document.getElementById('cancelar-horario');
    const error = document.getElementById('error-horario');

    if (formulario === null || botonNuevo === null) return;

    botonNuevo.addEventListener('click', () => {
        mostrarFormulario(null);
    });

    if (botonCancelar !== null) {
        botonCancelar.addEventListener('click', ocultarFormulario);
    }

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();

        const datos = leerFormulario(formulario);
        const mensaje = validarFormulario(datos);

        if (mensaje !== '') {
            error.textContent = mensaje;
            return;
        }

        const id = Number(formulario.querySelector('[name="id"]').value);

        if (id > 0) actualizarHorario(id, datos);
        else agregarHorario(datos);

        ocultarFormulario();
        renderizarAdminHorarios();
    });

    renderizarAdminHorarios();
};
