// Este módulo guarda y lee todos los datos del proyecto en localStorage.
// Aquí viven los horarios, las disciplinas y las reservas.

import { horariosGym } from './horario.js';
import { disciplinasBase } from './disciplinas.js';

const CLAVE_HORARIOS = 'horariosBushido';
const CLAVE_DISCIPLINAS = 'disciplinasBushido';
const CLAVE_RESERVAS = 'reservasBushido';

// Hace una copia sencilla de una lista para no modificar los datos originales.
const copiarLista = (lista) => {
    const copia = [];
    for (const item of lista) {
        copia.push(item);
    }
    return copia;
};

const guardarLista = (clave, lista) => {
    try {
        localStorage.setItem(clave, JSON.stringify(lista));
        return true;
    } catch {
        return false;
    }
};

// Si todavía no existe la clave, guarda los datos iniciales.
// Si el administrador borra todos los registros, se respeta la lista vacía.
const leerLista = (clave, datosIniciales) => {
    try {
        const guardado = localStorage.getItem(clave);

        if (guardado === null) {
            const iniciales = copiarLista(datosIniciales);
            guardarLista(clave, iniciales);
            return iniciales;
        }

        const lista = JSON.parse(guardado);
        if (Array.isArray(lista)) return lista;

        const iniciales = copiarLista(datosIniciales);
        guardarLista(clave, iniciales);
        return iniciales;
    } catch {
        return copiarLista(datosIniciales);
    }
};

const leerReservasGuardadas = () => {
    try {
        const guardado = localStorage.getItem(CLAVE_RESERVAS);
        if (guardado === null) return [];

        const lista = JSON.parse(guardado);
        if (Array.isArray(lista)) return lista;

        return [];
    } catch {
        return [];
    }
};

// Busca el número de id más alto y devuelve el siguiente.
const siguienteId = (lista) => {
    let mayor = 0;

    for (const item of lista) {
        if (typeof item.id === 'number' && item.id > mayor) {
            mayor = item.id;
        }
    }

    return mayor + 1;
};

// Arma un horario con todos sus campos en el mismo orden que usa la página.
const crearHorario = (datos, id) => {
    const dias = [];
    if (Array.isArray(datos.dias)) {
        for (const dia of datos.dias) {
            dias.push(dia);
        }
    }

    let accionText = datos.accionText;
    if (typeof accionText !== 'string' || accionText.trim() === '') {
        if (datos.requiereReserva) accionText = 'RESERVAR PLAZA';
        else accionText = 'ENTRADA LIBRE';
    }

    return {
        id: id,
        seccion: datos.seccion,
        dias: dias,
        disciplina: datos.disciplina,
        modalidad: datos.modalidad,
        horaInicio: datos.horaInicio,
        horaFin: datos.horaFin,
        turnoFiltro: datos.turnoFiltro,
        lugar: datos.lugar,
        instructor: datos.instructor,
        cargo: datos.cargo,
        iniciales: datos.iniciales,
        accionText: accionText,
        requiereReserva: datos.requiereReserva === true,
    };
};

const crearDisciplina = (datos, id) => {
    return {
        id: id,
        nombre: datos.nombre,
        descripcion: datos.descripcion,
        beneficio: datos.beneficio,
        icono: datos.icono,
        imagen: datos.imagen,
    };
};

// ------------------------- HORARIOS -------------------------

export const leerHorarios = () => {
    return leerLista(CLAVE_HORARIOS, horariosGym);
};

export const guardarHorarios = (horarios) => {
    return guardarLista(CLAVE_HORARIOS, horarios);
};

export const agregarHorario = (datos) => {
    const horarios = leerHorarios();
    const nuevo = crearHorario(datos, siguienteId(horarios));
    horarios.push(nuevo);
    guardarHorarios(horarios);
    return nuevo;
};

export const actualizarHorario = (id, datos) => {
    const horarios = leerHorarios();

    for (let i = 0; i < horarios.length; i++) {
        if (horarios[i].id === id) {
            horarios[i] = crearHorario(datos, id);
            guardarHorarios(horarios);
            return horarios[i];
        }
    }

    return null;
};

export const eliminarHorario = (id) => {
    const horarios = leerHorarios();
    const restantes = [];

    for (const horario of horarios) {
        if (horario.id !== id) restantes.push(horario);
    }

    guardarHorarios(restantes);
    return restantes.length !== horarios.length;
};

// ------------------------ DISCIPLINAS ------------------------

export const leerDisciplinas = () => {
    return leerLista(CLAVE_DISCIPLINAS, disciplinasBase);
};

export const guardarDisciplinas = (disciplinas) => {
    return guardarLista(CLAVE_DISCIPLINAS, disciplinas);
};

export const agregarDisciplina = (datos) => {
    const disciplinas = leerDisciplinas();
    const nueva = crearDisciplina(datos, siguienteId(disciplinas));
    disciplinas.push(nueva);
    guardarDisciplinas(disciplinas);
    return nueva;
};

export const actualizarDisciplina = (id, datos) => {
    const disciplinas = leerDisciplinas();

    for (let i = 0; i < disciplinas.length; i++) {
        if (disciplinas[i].id === id) {
            disciplinas[i] = crearDisciplina(datos, id);
            guardarDisciplinas(disciplinas);
            return disciplinas[i];
        }
    }

    return null;
};

export const eliminarDisciplina = (id) => {
    const disciplinas = leerDisciplinas();
    const restantes = [];

    for (const disciplina of disciplinas) {
        if (disciplina.id !== id) restantes.push(disciplina);
    }

    guardarDisciplinas(restantes);
    return restantes.length !== disciplinas.length;
};

// ------------------------- RESERVAS -------------------------

export const leerReservas = () => {
    return leerReservasGuardadas();
};

export const guardarReservas = (reservas) => {
    return guardarLista(CLAVE_RESERVAS, reservas);
};

export const eliminarReservaPorIndice = (indice) => {
    const reservas = leerReservas();

    if (indice < 0 || indice >= reservas.length) return false;

    reservas.splice(indice, 1);
    guardarReservas(reservas);
    return true;
};
