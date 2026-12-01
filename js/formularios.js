import {
    ICONOS,
    IMAGENES,
    SECCIONES,
    aMinutos,
    buscarConflicto,
    guardarDisciplina,
    guardarHorario,
    guardarLocal,
    normalizar,
    obtenerDisciplinas,
    obtenerLocales,
} from './datos.js';
import { ATRIBUCION, TESELAS } from './mapa.js';
import { clonarPlantilla, ponerTexto } from './plantillas.js';
import { crearVentana } from './ventanas.js';

// ============================================================
// FORMULARIOS DEL PANEL: disciplina, horario y local.
// El HTML de cada formulario está en admin.html.
// Cada formulario sirve para CREAR (si recibe null)
// y para EDITAR (si recibe un elemento: rellena los campos).
// Cuando se guarda, se llama a alGuardar(elementoGuardado).
// ============================================================

// ---------- Ayudas comunes ----------

// Abre una ventana con el formulario de la plantilla indicada.
const abrirVentanaConFormulario = (titulo, idPlantilla, claseVentana) => {
    const ventana = crearVentana(titulo, claseVentana);
    const formulario = clonarPlantilla(idPlantilla);
    ventana.querySelector('.ventana-cuerpo').append(formulario);

    // Al escribir en un campo, se borra su mensaje de error.
    formulario.addEventListener('input', (evento) => {
        ponerError(formulario, evento.target.name, '');
    });

    return { ventana, formulario };
};

// Escribe (o borra, si el mensaje es '') el error que va debajo de un campo.
const ponerError = (formulario, campo, mensaje) => {
    const error = formulario.querySelector('[data-error-de="' + campo + '"]');
    if (error) {
        error.textContent = mensaje;
    }
};

// Muestra un error general (el recuadro rojo de abajo del formulario).
const ponerErrorGeneral = (formulario, mensaje) => {
    formulario.querySelector('.error-general').textContent = mensaje;
};

// Lee el texto de un campo sin espacios en los extremos.
const leer = (formulario, campo) => formulario.elements[campo].value.trim();

// =============================================================
// FORMULARIO: DISCIPLINA
// =============================================================

const validarDisciplina = (formulario, disciplina) => {
    let valido = true;

    const nombre = leer(formulario, 'nombre');
    if (nombre.length < 3) {
        ponerError(formulario, 'nombre', 'Escribe un nombre de al menos 3 letras.');
        valido = false;
    } else {
        // El nombre no puede repetirse (sin contar la propia disciplina al editar).
        for (const otra of obtenerDisciplinas()) {
            const esLaMisma = disciplina && otra.id === disciplina.id;
            if (otra.nombre === normalizar(nombre) && !esLaMisma) {
                ponerError(formulario, 'nombre', 'Ya existe una disciplina con ese nombre.');
                valido = false;
            }
        }
    }

    if (leer(formulario, 'descripcion').length < 20) {
        ponerError(formulario, 'descripcion', 'Escribe una descripción de al menos 20 letras.');
        valido = false;
    }

    if (leer(formulario, 'beneficio').length < 3) {
        ponerError(formulario, 'beneficio', 'Escribe el beneficio principal, por ejemplo «Equilibrio».');
        valido = false;
    }

    return valido;
};

export const abrirFormularioDisciplina = (disciplina, alGuardar) => {
    let titulo = 'NUEVA DISCIPLINA';
    if (disciplina) titulo = 'EDITAR DISCIPLINA';
    const { ventana, formulario } = abrirVentanaConFormulario(titulo, 'plantilla-form-disciplina');
    const previa = formulario.querySelector('[data-campo="previa"]');

    // 1) Crear las opciones de iconos (con la plantilla-icono) y de fotos.
    for (const icono of ICONOS) {
        const opcion = clonarPlantilla('plantilla-icono');
        opcion.querySelector('input').value = icono.archivo;
        opcion.querySelector('img').src = './assets/icon/' + icono.archivo;
        opcion.querySelector('span').textContent = icono.nombre;
        formulario.querySelector('[data-campo="iconos"]').append(opcion);
    }
    for (const imagen of IMAGENES) {
        formulario.elements.imagen.append(new Option('Foto de ' + imagen.nombre, imagen.ruta));
    }

    // 2) Valores iniciales: vacíos si es nueva, o los de la disciplina si se edita.
    let imagenElegida = IMAGENES[0].ruta;
    if (disciplina) {
        formulario.elements.nombre.value = disciplina.nombre;
        formulario.elements.descripcion.value = disciplina.descripcion;
        formulario.elements.beneficio.value = disciplina.beneficio;
        formulario.elements.icono.value = disciplina.icono;
        formulario.elements.imagen.value = disciplina.imagen;
        formulario.elements.enServicios.checked = disciplina.enServicios;
        imagenElegida = disciplina.imagen;
        ponerTexto(formulario, 'guardar', 'Guardar cambios');
    } else {
        formulario.elements.icono.value = ICONOS[0].archivo;
        formulario.elements.enServicios.checked = true;
    }
    previa.src = imagenElegida;

    // 3) Elegir una foto de la academia.
    formulario.elements.imagen.addEventListener('change', () => {
        imagenElegida = formulario.elements.imagen.value;
        previa.src = imagenElegida;
    });

    // 4) O subir una foto propia: FileReader la convierte en texto (data URL)
    //    para poder guardarla en localStorage.
    formulario.elements.archivo.addEventListener('change', () => {
        const archivo = formulario.elements.archivo.files[0];
        if (!archivo) return;
        if (archivo.size > 500 * 1024) {
            ponerError(formulario, 'archivo', 'La imagen pesa más de 500 KB. Elige una más ligera.');
            return;
        }
        const lector = new FileReader();
        lector.onload = () => {
            imagenElegida = lector.result;
            previa.src = imagenElegida;
        };
        lector.readAsDataURL(archivo);
    });

    // 5) Guardar.
    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        ponerErrorGeneral(formulario, '');
        if (!validarDisciplina(formulario, disciplina)) return;

        const datos = {
            id: disciplina ? disciplina.id : null,
            nombre: leer(formulario, 'nombre'),
            descripcion: leer(formulario, 'descripcion'),
            beneficio: leer(formulario, 'beneficio'),
            icono: formulario.elements.icono.value,
            imagen: imagenElegida,
            enServicios: formulario.elements.enServicios.checked,
        };
        try {
            const guardada = guardarDisciplina(datos);
            ventana.close();
            alGuardar(guardada);
        } catch (error) {
            ponerErrorGeneral(formulario, error.message);
        }
    });

    ventana.showModal();
};

// =============================================================
// FORMULARIO: HORARIO
// =============================================================

const validarHorario = (formulario) => {
    let valido = true;

    if (formulario.elements.disciplina.value === '') {
        ponerErrorGeneral(formulario, 'Primero crea una disciplina en la sección Disciplinas.');
        valido = false;
    }

    if (leer(formulario, 'modalidad').length < 3) {
        ponerError(formulario, 'modalidad', 'Escribe la modalidad o el nivel, por ejemplo «Fundamentos».');
        valido = false;
    }

    const inicio = formulario.elements.horaInicio.value;
    const fin = formulario.elements.horaFin.value;
    if (inicio === '') {
        ponerError(formulario, 'horaInicio', 'Indica la hora de inicio.');
        valido = false;
    }
    if (fin === '') {
        ponerError(formulario, 'horaFin', 'Indica la hora de fin.');
        valido = false;
    } else if (inicio !== '' && aMinutos(fin) - aMinutos(inicio) < 30) {
        ponerError(formulario, 'horaFin', 'Debe ser al menos 30 minutos después del inicio.');
        valido = false;
    }

    if (leer(formulario, 'instructor').length < 3) {
        ponerError(formulario, 'instructor', 'Escribe el nombre del instructor.');
        valido = false;
    }

    return valido;
};

export const abrirFormularioHorario = (horario, alGuardar) => {
    let titulo = 'NUEVO HORARIO';
    if (horario) titulo = 'EDITAR HORARIO';
    const { ventana, formulario } = abrirVentanaConFormulario(titulo, 'plantilla-form-horario');
    const locales = obtenerLocales();

    // 1) Llenar las listas desplegables.
    for (const disciplina of obtenerDisciplinas()) {
        formulario.elements.disciplina.append(new Option(disciplina.nombre, disciplina.nombre));
    }
    for (const seccion of SECCIONES) {
        formulario.elements.seccion.append(new Option(seccion.dias.join(', '), seccion.nombre));
    }
    for (const local of locales) {
        formulario.elements.local.append(new Option(local.nombre, local.nombre));
    }

    // Las salas dependen del local: cada vez que cambia el local, se rehace la lista.
    const llenarSalas = () => {
        const local = locales.find((l) => l.nombre === formulario.elements.local.value);
        formulario.elements.lugar.replaceChildren();
        for (const sala of local.salas) {
            formulario.elements.lugar.append(new Option(sala, sala));
        }
    };
    formulario.elements.local.addEventListener('change', llenarSalas);

    // 2) Valores iniciales.
    if (horario) {
        formulario.elements.disciplina.value = horario.disciplina;
        formulario.elements.modalidad.value = horario.modalidad;
        formulario.elements.seccion.value = horario.seccion;
        formulario.elements.horaInicio.value = horario.horaInicio;
        formulario.elements.horaFin.value = horario.horaFin;
        formulario.elements.local.value = horario.local;
        llenarSalas();
        formulario.elements.lugar.value = horario.lugar;
        formulario.elements.instructor.value = horario.instructor;
        formulario.elements.cargo.value = horario.cargo;
        formulario.elements.requiereReserva.checked = horario.requiereReserva;
        ponerTexto(formulario, 'guardar', 'Guardar cambios');
    } else {
        formulario.elements.modalidad.value = 'Todos los niveles';
        formulario.elements.horaInicio.value = '20:00';
        formulario.elements.horaFin.value = '21:15';
        formulario.elements.requiereReserva.checked = true;
        llenarSalas();
    }

    // 3) Guardar.
    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        ponerErrorGeneral(formulario, '');
        if (!validarHorario(formulario)) return;

        const datos = {
            id: horario ? horario.id : null,
            disciplina: formulario.elements.disciplina.value,
            modalidad: leer(formulario, 'modalidad'),
            seccion: formulario.elements.seccion.value,
            horaInicio: formulario.elements.horaInicio.value,
            horaFin: formulario.elements.horaFin.value,
            local: formulario.elements.local.value,
            lugar: formulario.elements.lugar.value,
            instructor: leer(formulario, 'instructor'),
            cargo: leer(formulario, 'cargo'),
            requiereReserva: formulario.elements.requiereReserva.checked,
        };

        // ¿La sala o el instructor ya están ocupados a esa hora?
        const conflicto = buscarConflicto(datos);
        if (conflicto !== '') {
            ponerErrorGeneral(formulario, conflicto);
            return;
        }

        try {
            const guardado = guardarHorario(datos);
            ventana.close();
            alGuardar(guardado);
        } catch (error) {
            ponerErrorGeneral(formulario, error.message);
        }
    });

    ventana.showModal();
};

// =============================================================
// FORMULARIO: LOCAL (con un mapa para marcar la ubicación)
// =============================================================

// El área "Salas" tiene una sala por línea: la convertimos en una lista.
const leerSalas = (formulario) => {
    const salas = [];
    for (const linea of formulario.elements.salas.value.split('\n')) {
        const sala = normalizar(linea);
        if (sala !== '' && !salas.includes(sala)) {
            salas.push(sala);
        }
    }
    return salas;
};

const validarLocal = (formulario, local) => {
    let valido = true;

    const nombre = leer(formulario, 'nombre');
    if (nombre.length < 3) {
        ponerError(formulario, 'nombre', 'Escribe un nombre de al menos 3 letras.');
        valido = false;
    } else {
        for (const otro of obtenerLocales()) {
            const esElMismo = local && otro.id === local.id;
            if (otro.nombre === normalizar(nombre) && !esElMismo) {
                ponerError(formulario, 'nombre', 'Ya existe un local con ese nombre.');
                valido = false;
            }
        }
    }

    if (leer(formulario, 'direccion').length < 5) {
        ponerError(formulario, 'direccion', 'Escribe la dirección del local.');
        valido = false;
    }

    if (leer(formulario, 'atencion').length < 5) {
        ponerError(formulario, 'atencion', 'Escribe el horario de atención al público.');
        valido = false;
    }

    if (leerSalas(formulario).length === 0) {
        ponerError(formulario, 'salas', 'Añade al menos una sala.');
        valido = false;
    }

    if (leer(formulario, 'lat') === '' || leer(formulario, 'lng') === '') {
        ponerError(formulario, 'lat', 'Marca la ubicación haciendo clic en el mapa.');
        valido = false;
    }

    return valido;
};

export const abrirFormularioLocal = (local, alGuardar) => {
    let titulo = 'NUEVO LOCAL';
    if (local) titulo = 'EDITAR LOCAL';
    const { ventana, formulario } = abrirVentanaConFormulario(titulo, 'plantilla-form-local', 'ventana-ancha');

    // 1) Valores iniciales. Si es nuevo, el mapa empieza en el centro de Madrid.
    let lat = 40.4168;
    let lng = -3.7038;
    if (local) {
        formulario.elements.nombre.value = local.nombre;
        formulario.elements.direccion.value = local.direccion;
        formulario.elements.atencion.value = local.atencion;
        formulario.elements.salas.value = local.salas.join('\n');
        lat = local.lat;
        lng = local.lng;
        ponerTexto(formulario, 'guardar', 'Guardar cambios');
    } else {
        formulario.elements.atencion.value = 'Lun a Vie 07:00 - 21:00 · Sáb 07:00 - 17:00';
    }
    formulario.elements.lat.value = lat;
    formulario.elements.lng.value = lng;

    // 2) Guardar.
    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        ponerErrorGeneral(formulario, '');
        if (!validarLocal(formulario, local)) return;

        const datos = {
            id: local ? local.id : null,
            nombre: leer(formulario, 'nombre'),
            direccion: leer(formulario, 'direccion'),
            atencion: leer(formulario, 'atencion'),
            salas: leerSalas(formulario),
            lat: Number(formulario.elements.lat.value),
            lng: Number(formulario.elements.lng.value),
        };
        try {
            const guardado = guardarLocal(datos);
            ventana.close();
            alGuardar(guardado);
        } catch (error) {
            ponerErrorGeneral(formulario, error.message);
        }
    });

    ventana.showModal();

    // 3) Mapa: se crea DESPUÉS de abrir la ventana para que Leaflet sepa su tamaño.
    //    Al hacer clic, se mueve el marcador y se escriben las coordenadas.
    if (typeof L === 'undefined') return; // sin internet: se escriben a mano

    const mapa = L.map(formulario.querySelector('[data-campo="mapa"]')).setView([lat, lng], 13);
    L.tileLayer(TESELAS, { attribution: ATRIBUCION, maxZoom: 19 }).addTo(mapa);
    const marcador = L.marker([lat, lng]).addTo(mapa);

    mapa.on('click', (evento) => {
        marcador.setLatLng(evento.latlng);
        formulario.elements.lat.value = evento.latlng.lat.toFixed(5);
        formulario.elements.lng.value = evento.latlng.lng.toFixed(5);
        ponerError(formulario, 'lat', '');
    });
};
