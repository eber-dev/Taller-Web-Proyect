import { horariosGym } from './horario.js';

// ============================================================
// DATOS DE LA ACADEMIA
// Todo se guarda en el navegador con localStorage, en una sola clave:
//
//   bushidoDatos = { disciplinas: [...], horarios: [...], locales: [...] }
//
// La primera vez no hay nada guardado y se usan los datos iniciales.
// ============================================================

const CLAVE = 'bushidoDatos';

// Grupos de días de la página de horarios.
export const SECCIONES = [
    { nombre: 'LUNES, MIÉRCOLES Y VIERNES', corto: 'Lun, Mié y Vie', dias: ['Lunes', 'Miércoles', 'Viernes'] },
    { nombre: 'MARTES Y JUEVES', corto: 'Mar y Jue', dias: ['Martes', 'Jueves'] },
    { nombre: 'SÁBADOS · MASTERCLASSES & SPARRING', corto: 'Sábados', dias: ['Sábado'] },
];

// Iconos que se pueden elegir para el beneficio de una disciplina.
export const ICONOS = [
    { archivo: 'electric.svg', nombre: 'Energía' },
    { archivo: 'fire.svg', nombre: 'Intensidad' },
    { archivo: 'cognition.svg', nombre: 'Técnica' },
    { archivo: 'speed.svg', nombre: 'Velocidad' },
    { archivo: 'shield.svg', nombre: 'Defensa' },
    { archivo: 'target.svg', nombre: 'Precisión' },
    { archivo: 'sports_martial_arts.svg', nombre: 'Combate' },
    { archivo: 'handshake.svg', nombre: 'Respeto' },
];

// Fotos de la academia que se pueden usar como portada.
export const IMAGENES = [
    { ruta: './assets/img/01_Karate.jpg', nombre: 'Karate' },
    { ruta: './assets/img/02_Muay_Thai.jpg', nombre: 'Muay Thai' },
    { ruta: './assets/img/03_Jiu_Jitsu.jpg', nombre: 'Jiu-Jitsu' },
    { ruta: './assets/img/04_Kickboxing.jpg', nombre: 'Kickboxing' },
    { ruta: './assets/img/05_Defensa_Personal.jpg', nombre: 'Defensa personal' },
];

// ---------- Datos iniciales ----------

const DISCIPLINAS_INICIALES = [
    {
        id: 1,
        nombre: 'KARATE DO',
        descripcion: 'El camino de la mano vacía. Tradición, disciplina y control absoluto. Domina las bases fundamentales del combate estructurado.',
        beneficio: 'Control y Precisión',
        icono: 'electric.svg',
        imagen: './assets/img/01_Karate.jpg',
        enServicios: true,
    },
    {
        id: 2,
        nombre: 'MUAY THAI',
        descripcion: 'El arte de las ocho extremidades. Acondicionamiento extremo, poder de impacto y eficacia probada en el ring.',
        beneficio: 'Resistencia Extrema',
        icono: 'fire.svg',
        imagen: './assets/img/02_Muay_Thai.jpg',
        enServicios: true,
    },
    {
        id: 3,
        nombre: 'JIU-JITSU',
        descripcion: 'El arte suave. Domina el combate en el suelo mediante técnica, palancas y estrangulaciones, neutralizando oponentes más grandes.',
        beneficio: 'Técnica sobre Fuerza',
        icono: 'cognition.svg',
        imagen: './assets/img/03_Jiu_Jitsu.jpg',
        enServicios: true,
    },
    {
        id: 4,
        nombre: 'KICKBOXING',
        descripcion: 'Velocidad, agilidad y combinaciones explosivas. Un entrenamiento cardiovascular de élite combinado con técnicas de striking precisas.',
        beneficio: 'Agilidad Explosiva',
        icono: 'speed.svg',
        imagen: './assets/img/04_Kickboxing.jpg',
        enServicios: true,
    },
    {
        id: 5,
        nombre: 'DEFENSA PERSONAL',
        descripcion: 'Técnicas prácticas y eficaces para situaciones reales. Mejora tu consciencia situacional y aprende a protegerte bajo presión.',
        beneficio: 'Seguridad Real',
        icono: 'shield.svg',
        imagen: './assets/img/05_Defensa_Personal.jpg',
        enServicios: true,
    },
    // Estas tres tienen horarios pero no salían en Servicios.
    // Quedan ocultas en Servicios hasta que tengan su propia foto.
    {
        id: 6,
        nombre: 'BOXEO',
        descripcion: 'La dulce ciencia. Juego de pies, esquivas y combinaciones de puño precisas para dominar la distancia.',
        beneficio: 'Reflejos y Precisión',
        icono: 'target.svg',
        imagen: './assets/img/04_Kickboxing.jpg',
        enServicios: false,
    },
    {
        id: 7,
        nombre: 'MMA',
        descripcion: 'Artes marciales mixtas: golpeo, derribos y lucha en el suelo integrados en un sistema de combate completo.',
        beneficio: 'Combate Total',
        icono: 'sports_martial_arts.svg',
        imagen: './assets/img/02_Muay_Thai.jpg',
        enServicios: false,
    },
    {
        id: 8,
        nombre: 'ACONDICIONAMIENTO',
        descripcion: 'Fuerza, movilidad y resistencia orientadas al rendimiento marcial. El complemento ideal para cualquier disciplina.',
        beneficio: 'Fuerza y Resistencia',
        icono: 'fire.svg',
        imagen: './assets/img/05_Defensa_Personal.jpg',
        enServicios: false,
    },
];

const crearDatosIniciales = () => {
    const horarios = [];
    const salas = [];

    for (const horario of horariosGym) {
        // Copiamos cada horario de horario.js y le ponemos el local.
        const copia = { ...horario, local: 'SEDE GOYA' };

        // Jiu-Jitsu se llamaba distinto en Servicios y en Horarios: lo unificamos.
        if (copia.disciplina === 'BRAZILIAN JIU-JITSU') {
            copia.disciplina = 'JIU-JITSU';
        }
        horarios.push(copia);

        // Cada lugar distinto se convierte en una sala del local.
        if (!salas.includes(horario.lugar)) {
            salas.push(horario.lugar);
        }
    }

    const local = {
        id: 1,
        nombre: 'SEDE GOYA',
        direccion: 'Calle de Alcalá, 120 · 28009 Madrid',
        atencion: 'Lun a Vie 07:00 - 21:00 · Sáb 07:00 - 17:00',
        salas: salas,
        lat: 40.4238,
        lng: -3.6772,
    };

    // JSON.parse(JSON.stringify(...)) hace una copia, así no se modifica la lista original.
    const disciplinas = JSON.parse(JSON.stringify(DISCIPLINAS_INICIALES));

    return { disciplinas: disciplinas, horarios: horarios, locales: [local] };
};

// ---------- Leer y guardar ----------

export const leerDatos = () => {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado === null) {
        return crearDatosIniciales();
    }
    return JSON.parse(guardado);
};

export const guardarDatos = (datos) => {
    try {
        localStorage.setItem(CLAVE, JSON.stringify(datos));
    } catch {
        // Pasa si el navegador se queda sin espacio (por ejemplo, imágenes muy pesadas).
        throw new Error('No hay espacio para guardar. Usa imágenes más ligeras.');
    }
};

// Borra todo: la web vuelve a los datos iniciales.
export const restablecerDatos = () => {
    localStorage.removeItem(CLAVE);
};

export const obtenerDisciplinas = () => leerDatos().disciplinas;
export const obtenerHorarios = () => leerDatos().horarios;
export const obtenerLocales = () => leerDatos().locales;

// ---------- Pequeñas ayudas ----------

// Pasa un texto a mayúsculas y le quita los espacios de los extremos.
export const normalizar = (texto) => String(texto).trim().toUpperCase();

// "07:30" → 450 minutos (sirve para comparar horas).
export const aMinutos = (hora) => {
    const partes = hora.split(':');
    return Number(partes[0]) * 60 + Number(partes[1]);
};

export const turnoDe = (hora) => {
    if (aMinutos(hora) < 12 * 60) return 'MAÑANA';
    return 'TARDE / NOCHE';
};

// "Prof. Mateo Silva" → "MS". Se saltan los apodos entre comillas y los títulos con punto.
export const inicialesDe = (nombre) => {
    let iniciales = '';
    for (const palabra of nombre.split(' ')) {
        const esApodo = palabra.startsWith('"') || palabra.endsWith('"');
        const esTitulo = palabra.endsWith('.');
        if (palabra === '' || esApodo || esTitulo) continue;
        iniciales += palabra[0];
        if (iniciales.length === 2) break;
    }
    return iniciales.toUpperCase() || '?';
};

// Cuántos horarios tienen ese valor. Ej.: contarHorarios('local', 'SEDE GOYA')
export const contarHorarios = (campo, valor) => {
    let total = 0;
    for (const horario of obtenerHorarios()) {
        if (horario[campo] === valor) total++;
    }
    return total;
};

// ---------- Disciplinas ----------

// Si la disciplina no tiene id es nueva; si lo tiene, se actualiza.
export const guardarDisciplina = (disciplina) => {
    const datos = leerDatos();
    disciplina.nombre = normalizar(disciplina.nombre);

    // No puede haber dos disciplinas con el mismo nombre.
    for (const otra of datos.disciplinas) {
        if (otra.nombre === disciplina.nombre && otra.id !== disciplina.id) {
            throw new Error('Ya existe una disciplina llamada ' + disciplina.nombre + '.');
        }
    }

    if (!disciplina.id) {
        disciplina.id = Date.now();
        datos.disciplinas.push(disciplina);
    } else {
        const posicion = datos.disciplinas.findIndex((d) => d.id === disciplina.id);
        const nombreAnterior = datos.disciplinas[posicion].nombre;
        datos.disciplinas[posicion] = disciplina;

        // Si cambió el nombre, también lo cambiamos en sus horarios.
        for (const horario of datos.horarios) {
            if (horario.disciplina === nombreAnterior) horario.disciplina = disciplina.nombre;
        }
    }

    guardarDatos(datos);
    return disciplina;
};

// Elimina la disciplina y también sus horarios.
export const eliminarDisciplina = (disciplina) => {
    const datos = leerDatos();
    datos.disciplinas = datos.disciplinas.filter((d) => d.id !== disciplina.id);
    datos.horarios = datos.horarios.filter((h) => h.disciplina !== disciplina.nombre);
    guardarDatos(datos);
};

// ---------- Horarios ----------

// Revisa si la sala o el instructor ya tienen clase a esa hora esos días.
// Devuelve un mensaje con el problema, o '' si está libre.
export const buscarConflicto = (nuevo) => {
    for (const h of obtenerHorarios()) {
        if (h.id === nuevo.id) continue; // al editar, no se compara consigo mismo
        if (h.seccion !== nuevo.seccion) continue; // otros días: no chocan

        const seCruzan =
            aMinutos(nuevo.horaInicio) < aMinutos(h.horaFin) && aMinutos(h.horaInicio) < aMinutos(nuevo.horaFin);
        if (!seCruzan) continue;

        if (h.local === nuevo.local && h.lugar === nuevo.lugar) {
            return h.lugar + ' ya está ocupado de ' + h.horaInicio + ' a ' + h.horaFin + ' con ' + h.disciplina + '.';
        }
        if (normalizar(h.instructor) === normalizar(nuevo.instructor)) {
            return h.instructor + ' ya tiene clase de ' + h.horaInicio + ' a ' + h.horaFin + ' esos días.';
        }
    }
    return '';
};

export const guardarHorario = (horario) => {
    const datos = leerDatos();

    // Completamos los datos que se calculan solos.
    const seccion = SECCIONES.find((s) => s.nombre === horario.seccion);
    horario.dias = seccion.dias;
    horario.turnoFiltro = turnoDe(horario.horaInicio);
    horario.iniciales = inicialesDe(horario.instructor);
    horario.cargo = normalizar(horario.cargo) || 'INSTRUCTOR BUSHIDO';
    if (horario.requiereReserva) {
        horario.accionText = 'RESERVAR PLAZA';
    } else {
        horario.accionText = 'ENTRADA LIBRE (SOCIOS)';
    }

    if (!horario.id) {
        horario.id = Date.now();
        datos.horarios.push(horario);
    } else {
        const posicion = datos.horarios.findIndex((h) => h.id === horario.id);
        datos.horarios[posicion] = horario;
    }

    guardarDatos(datos);
    return horario;
};

export const eliminarHorario = (horario) => {
    const datos = leerDatos();
    datos.horarios = datos.horarios.filter((h) => h.id !== horario.id);
    guardarDatos(datos);
};

// ---------- Locales ----------

export const guardarLocal = (local) => {
    const datos = leerDatos();
    local.nombre = normalizar(local.nombre);

    for (const otro of datos.locales) {
        if (otro.nombre === local.nombre && otro.id !== local.id) {
            throw new Error('Ya existe un local llamado ' + local.nombre + '.');
        }
    }

    if (!local.id) {
        local.id = Date.now();
        datos.locales.push(local);
    } else {
        const posicion = datos.locales.findIndex((l) => l.id === local.id);
        const nombreAnterior = datos.locales[posicion].nombre;

        // No se puede quitar una sala que todavía tiene clases.
        for (const horario of datos.horarios) {
            if (horario.local === nombreAnterior && !local.salas.includes(horario.lugar)) {
                throw new Error('La sala ' + horario.lugar + ' tiene clases. Cámbialas de sala antes de quitarla.');
            }
        }

        datos.locales[posicion] = local;

        // Si cambió el nombre, también lo cambiamos en sus horarios.
        for (const horario of datos.horarios) {
            if (horario.local === nombreAnterior) horario.local = local.nombre;
        }
    }

    guardarDatos(datos);
    return local;
};

export const eliminarLocal = (local) => {
    const datos = leerDatos();
    datos.locales = datos.locales.filter((l) => l.id !== local.id);
    guardarDatos(datos);
};

// ---------- Exportar e importar ----------
// localStorage solo existe en ESTE navegador. Para pasar los datos a otro
// ordenador (por ejemplo, el del profe) se guardan en un archivo .json.

export const exportarDatos = () => {
    return JSON.stringify(leerDatos(), null, 2);
};

export const importarDatos = (texto) => {
    const datos = JSON.parse(texto);
    if (!datos.disciplinas || !datos.horarios || !datos.locales) {
        throw new Error('El archivo no tiene disciplinas, horarios y locales.');
    }
    guardarDatos(datos);
};
