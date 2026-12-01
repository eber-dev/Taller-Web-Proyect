import {
    ICONOS,
    IMAGENES,
    SECCIONES,
    aMinutos,
    buscarConflicto,
    escapar,
    guardarDisciplina,
    guardarHorario,
    guardarLocal,
    normalizar,
    obtenerDisciplinas,
    obtenerHorarios,
    obtenerLocales,
    turnoDe,
} from './datos.js';
import { cargarLeaflet } from './mapa.js';

// ============================================================
// VENTANAS Y FORMULARIOS DEL PANEL DE ADMINISTRACIÓN
// Cada formulario sirve para CREAR (sin datos) y para EDITAR
// (recibe el elemento y rellena los campos con sus valores).
// ============================================================

// ---------- Avisos breves (toasts) ----------

let zonaAvisos = null;

export const notificar = (texto) => {
    if (!zonaAvisos || !zonaAvisos.isConnected) {
        zonaAvisos = document.createElement('div');
        zonaAvisos.className = 'avisos';
        zonaAvisos.setAttribute('role', 'status');
        zonaAvisos.setAttribute('aria-live', 'polite');
        document.body.append(zonaAvisos);
    }
    const aviso = document.createElement('div');
    aviso.className = 'aviso';
    aviso.textContent = texto;
    zonaAvisos.append(aviso);
    setTimeout(() => {
        aviso.classList.add('saliendo');
        setTimeout(() => aviso.remove(), 250);
    }, 3500);
};

// ---------- Ventana base ----------

let contadorDialogos = 0;

const crearDialogo = (titulo, clase = '') => {
    contadorDialogos++;
    const idTitulo = `gestion-titulo-${contadorDialogos}`;
    const dialogo = document.createElement('dialog');
    dialogo.className = `gestion-modal ${clase}`;
    dialogo.setAttribute('aria-labelledby', idTitulo);
    dialogo.innerHTML = `
        <header class="gestion-header">
            <h2 id="${idTitulo}">${titulo}</h2>
            <button type="button" class="gestion-cerrar" aria-label="Cerrar">×</button>
        </header>
        <div class="gestion-cuerpo"></div>`;
    document.body.append(dialogo);

    // Al cerrarse, la ventana se borra del HTML.
    dialogo.querySelector('.gestion-cerrar').addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('close', () => dialogo.remove());

    const cuerpo = dialogo.querySelector('.gestion-cuerpo');
    cuerpo.addEventListener('click', (evento) => {
        if (evento.target.closest('[data-cancelar]')) dialogo.close();
    });
    return { dialogo, cuerpo };
};

// Pregunta Sí/No con una ventana propia. Devuelve true o false.
export const confirmar = ({ titulo, mensaje, accion }) =>
    new Promise((resolve) => {
        const { dialogo, cuerpo } = crearDialogo(titulo, 'gestion-confirmar');
        let respuesta = false;
        cuerpo.innerHTML = `
            <p class="gestion-texto">${mensaje}</p>
            <div class="gestion-acciones">
                <button type="button" class="gestion-secundario" data-cancelar>Cancelar</button>
                <button type="button" class="gestion-peligro" data-confirmar>${accion}</button>
            </div>`;
        cuerpo.querySelector('[data-confirmar]').addEventListener('click', () => {
            respuesta = true;
            dialogo.close();
        });
        dialogo.addEventListener('close', () => resolve(respuesta));
        dialogo.showModal();
        cuerpo.querySelector('[data-cancelar]').focus();
    });

// Mensaje informativo con un solo botón (por ejemplo, cuando algo no se puede hacer).
export const avisar = ({ titulo, mensaje }) => {
    const { dialogo, cuerpo } = crearDialogo(titulo, 'gestion-confirmar');
    cuerpo.innerHTML = `
        <p class="gestion-texto">${mensaje}</p>
        <div class="gestion-acciones">
            <button type="button" class="gestion-primario" data-cancelar>Entendido</button>
        </div>`;
    dialogo.showModal();
    cuerpo.querySelector('[data-cancelar]').focus();
};

// ---------- Validación ----------
// Se valida al salir de cada campo y el error se quita en cuanto se corrige.

const mostrarError = (formulario, nombre, mensaje) => {
    const salida = formulario.querySelector(`[data-error-de="${nombre}"]`);
    if (salida) salida.textContent = mensaje || '';
    const control = formulario.elements[nombre];
    if (control && control.setAttribute) {
        control.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
    }
};

// reglas = { nombreDelCampo: función que devuelve el error o null }
const prepararValidacion = (formulario, reglas) => {
    for (const nombre in reglas) {
        const control = formulario.elements[nombre];
        let modificado = false;
        control.addEventListener('input', () => {
            modificado = true;
            if (control.getAttribute('aria-invalid') === 'true') {
                mostrarError(formulario, nombre, reglas[nombre]());
            }
        });
        control.addEventListener('blur', () => {
            if (modificado) mostrarError(formulario, nombre, reglas[nombre]());
        });
    }

    // Esta función se llama al enviar: revisa todo y pone el foco en el primer error.
    return () => {
        let primero = null;
        for (const nombre in reglas) {
            const mensaje = reglas[nombre]();
            mostrarError(formulario, nombre, mensaje);
            if (mensaje && !primero) primero = formulario.elements[nombre];
        }
        if (primero) primero.focus();
        return primero === null;
    };
};

const leerTexto = (formulario, nombre) =>
    formulario.elements[nombre].value.trim().replace(/\s+/g, ' ');

// Reduce la imagen subida para que quepa en localStorage (máx. 900 px de ancho).
const reducirImagen = (archivo) =>
    new Promise((resolve, reject) => {
        const url = URL.createObjectURL(archivo);
        const imagen = new Image();
        imagen.onload = () => {
            const escala = Math.min(1, 900 / imagen.naturalWidth);
            const lienzo = document.createElement('canvas');
            lienzo.width = Math.round(imagen.naturalWidth * escala);
            lienzo.height = Math.round(imagen.naturalHeight * escala);
            lienzo.getContext('2d').drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
            URL.revokeObjectURL(url);
            resolve(lienzo.toDataURL('image/jpeg', 0.8));
        };
        imagen.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('No se pudo leer la imagen. Prueba con otro archivo JPG o PNG.'));
        };
        imagen.src = url;
    });

// =============================================================
// FORMULARIO: DISCIPLINA
// =============================================================

export const abrirFormularioDisciplina = (disciplina, alGuardar) => {
    const editando = Boolean(disciplina);
    const actual = disciplina || {
        nombre: '',
        descripcion: '',
        beneficio: '',
        icono: ICONOS[0].archivo,
        imagen: IMAGENES[0].ruta,
        enServicios: true,
    };
    const { dialogo, cuerpo } = crearDialogo(editando ? 'EDITAR DISCIPLINA' : 'NUEVA DISCIPLINA');

    // ¿La imagen actual es una foto subida (data:...) o una de la academia?
    const esSubida = actual.imagen.startsWith('data:');

    let opcionesImagen = '';
    for (const img of IMAGENES) {
        const elegida = img.ruta === actual.imagen ? 'selected' : '';
        opcionesImagen += `<option value="${img.ruta}" ${elegida}>Foto de ${img.nombre}</option>`;
    }

    let iconos = '';
    for (const icono of ICONOS) {
        const marcado = icono.archivo === actual.icono ? 'checked' : '';
        iconos += `
            <label class="icono-opcion" title="${icono.nombre}">
                <input type="radio" name="icono" value="${icono.archivo}" ${marcado} />
                <img src="./assets/icon/${icono.archivo}" alt="" />
                <span>${icono.nombre}</span>
            </label>`;
    }

    cuerpo.innerHTML = `
        <form class="gestion-form" novalidate>
            <div class="campo">
                <label for="d-nombre">Nombre</label>
                <input id="d-nombre" name="nombre" maxlength="30" autocomplete="off" value="${escapar(actual.nombre)}" />
                <p class="campo-error" data-error-de="nombre"></p>
            </div>
            <div class="campo">
                <div class="campo-etiqueta">
                    <label for="d-descripcion">Descripción</label>
                    <span class="campo-contador">${actual.descripcion.length} / 220</span>
                </div>
                <textarea id="d-descripcion" name="descripcion" rows="3" maxlength="220">${escapar(actual.descripcion)}</textarea>
                <p class="campo-ayuda">Una o dos frases sobre qué se entrena y para quién es.</p>
                <p class="campo-error" data-error-de="descripcion"></p>
            </div>
            <div class="campo">
                <label for="d-beneficio">Beneficio principal</label>
                <input id="d-beneficio" name="beneficio" maxlength="32" placeholder="Ej.: Equilibrio y Flexibilidad" value="${escapar(actual.beneficio)}" />
                <p class="campo-error" data-error-de="beneficio"></p>
            </div>
            <fieldset class="campo">
                <legend>Icono del beneficio</legend>
                <div class="iconos-grid">${iconos}</div>
            </fieldset>
            <div class="campo">
                <label for="d-imagen">Imagen de portada</label>
                <div class="imagen-selector">
                    <img class="imagen-previa" src="${escapar(actual.imagen)}" alt="Vista previa de la portada" />
                    <div class="imagen-controles">
                        <select id="d-imagen" name="imagen">
                            ${opcionesImagen}
                            <option value="subir" ${esSubida ? 'selected' : ''}>Subir una imagen propia…</option>
                        </select>
                        <input type="file" name="archivo" accept="image/jpeg,image/png,image/webp" aria-label="Archivo de imagen" ${esSubida ? '' : 'hidden'} />
                        <p class="campo-ayuda">JPG, PNG o WebP. Se optimiza al subirla.</p>
                        <p class="campo-error" data-error-de="archivo"></p>
                    </div>
                </div>
            </div>
            <label class="campo-check">
                <input type="checkbox" name="enServicios" ${actual.enServicios ? 'checked' : ''} />
                <span>Mostrar en la página de Servicios</span>
            </label>
            <p class="gestion-error-general" role="alert"></p>
            <div class="gestion-acciones">
                <button type="button" class="gestion-secundario" data-cancelar>Cancelar</button>
                <button type="submit" class="gestion-primario">${editando ? 'Guardar cambios' : 'Crear disciplina'}</button>
            </div>
        </form>`;

    const formulario = cuerpo.querySelector('form');
    const general = formulario.querySelector('.gestion-error-general');
    const previa = formulario.querySelector('.imagen-previa');
    const archivo = formulario.elements.archivo;
    let imagenSubida = esSubida ? actual.imagen : null;

    // Nombres usados por OTRAS disciplinas (para no repetir).
    const otrosNombres = obtenerDisciplinas()
        .filter((d) => d.id !== actual.id)
        .map((d) => d.nombre);

    const validar = prepararValidacion(formulario, {
        nombre: () => {
            const nombre = leerTexto(formulario, 'nombre');
            if (nombre.length === 0) return 'Escribe el nombre de la disciplina.';
            if (nombre.length < 3) return 'El nombre necesita al menos 3 caracteres.';
            if (otrosNombres.includes(normalizar(nombre))) return 'Ya existe una disciplina con ese nombre.';
            return null;
        },
        descripcion: () => {
            const largo = leerTexto(formulario, 'descripcion').length;
            if (largo === 0) return 'Añade una descripción breve.';
            if (largo < 20) return `Añade un poco más de detalle (mínimo 20 caracteres, llevas ${largo}).`;
            return null;
        },
        beneficio: () =>
            leerTexto(formulario, 'beneficio').length < 3
                ? 'Indica el beneficio principal, por ejemplo «Equilibrio y Flexibilidad».'
                : null,
    });

    formulario.elements.descripcion.addEventListener('input', () => {
        formulario.querySelector('.campo-contador').textContent =
            `${formulario.elements.descripcion.value.length} / 220`;
    });

    // Cambiar entre una foto de la academia y una propia.
    formulario.elements.imagen.addEventListener('change', () => {
        mostrarError(formulario, 'archivo', null);
        if (formulario.elements.imagen.value === 'subir') {
            archivo.hidden = false;
            if (imagenSubida) previa.src = imagenSubida;
            archivo.click();
        } else {
            archivo.hidden = true;
            previa.src = formulario.elements.imagen.value;
        }
    });

    archivo.addEventListener('change', async () => {
        const elegido = archivo.files[0];
        if (!elegido) return;
        if (!elegido.type.startsWith('image/')) {
            mostrarError(formulario, 'archivo', 'Ese archivo no es una imagen. Elige un JPG, PNG o WebP.');
            return;
        }
        try {
            imagenSubida = await reducirImagen(elegido);
            previa.src = imagenSubida;
            mostrarError(formulario, 'archivo', null);
        } catch (error) {
            mostrarError(formulario, 'archivo', error.message);
        }
    });

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        general.textContent = '';
        const valido = validar();
        const usaArchivo = formulario.elements.imagen.value === 'subir';
        if (usaArchivo && !imagenSubida) {
            mostrarError(formulario, 'archivo', 'Elige una imagen o usa una de las fotos de la academia.');
            return;
        }
        if (!valido) return;
        try {
            const guardada = guardarDisciplina({
                id: actual.id,
                nombre: leerTexto(formulario, 'nombre'),
                descripcion: leerTexto(formulario, 'descripcion'),
                beneficio: leerTexto(formulario, 'beneficio'),
                icono: formulario.elements.icono.value,
                imagen: usaArchivo ? imagenSubida : formulario.elements.imagen.value,
                enServicios: formulario.elements.enServicios.checked,
            });
            dialogo.close();
            alGuardar(guardada, editando);
        } catch (error) {
            general.textContent = error.message;
        }
    });

    dialogo.showModal();
    formulario.elements.nombre.focus();
};

// =============================================================
// FORMULARIO: HORARIO
// =============================================================

export const abrirFormularioHorario = (horario, alGuardar) => {
    const editando = Boolean(horario);
    const disciplinas = obtenerDisciplinas()
        .map((d) => d.nombre)
        .sort((a, b) => a.localeCompare(b, 'es'));
    const locales = obtenerLocales();

    if (disciplinas.length === 0) {
        avisar({ titulo: 'FALTAN DISCIPLINAS', mensaje: 'Crea primero una disciplina para poder asignarle horarios.' });
        return;
    }

    const actual = horario || {
        disciplina: disciplinas[0],
        modalidad: 'Todos los niveles',
        seccion: SECCIONES[0].nombre,
        horaInicio: '20:00',
        horaFin: '21:15',
        local: locales[0].nombre,
        lugar: locales[0].salas[0],
        instructor: '',
        cargo: '',
        requiereReserva: true,
    };

    // Lista de instructores conocidos con su cargo (para autocompletar).
    const cargos = {};
    for (const h of obtenerHorarios()) cargos[h.instructor] = h.cargo;

    const { dialogo, cuerpo } = crearDialogo(editando ? 'EDITAR HORARIO' : 'NUEVO HORARIO');

    let opcionesDisciplina = '';
    for (const nombre of disciplinas) {
        const elegida = nombre === actual.disciplina ? 'selected' : '';
        opcionesDisciplina += `<option value="${escapar(nombre)}" ${elegida}>${escapar(nombre)}</option>`;
    }
    let opcionesSeccion = '';
    for (const s of SECCIONES) {
        const elegida = s.nombre === actual.seccion ? 'selected' : '';
        opcionesSeccion += `<option value="${escapar(s.nombre)}" ${elegida}>${s.dias.join(', ')}</option>`;
    }
    let opcionesLocal = '';
    for (const l of locales) {
        const elegido = l.nombre === actual.local ? 'selected' : '';
        opcionesLocal += `<option value="${escapar(l.nombre)}" ${elegido}>${escapar(l.nombre)}</option>`;
    }
    let opcionesInstructor = '';
    for (const nombre in cargos) opcionesInstructor += `<option value="${escapar(nombre)}"></option>`;

    cuerpo.innerHTML = `
        <form class="gestion-form" novalidate>
            <div class="campo-fila">
                <div class="campo">
                    <label for="h-disciplina">Disciplina</label>
                    <select id="h-disciplina" name="disciplina">${opcionesDisciplina}</select>
                </div>
                <div class="campo">
                    <label for="h-modalidad">Modalidad o nivel</label>
                    <input id="h-modalidad" name="modalidad" maxlength="32" autocomplete="off" value="${escapar(actual.modalidad)}" />
                    <p class="campo-error" data-error-de="modalidad"></p>
                </div>
            </div>
            <div class="campo">
                <label for="h-seccion">Días</label>
                <select id="h-seccion" name="seccion">${opcionesSeccion}</select>
            </div>
            <div class="campo-fila">
                <div class="campo">
                    <label for="h-inicio">Hora de inicio</label>
                    <input id="h-inicio" name="horaInicio" type="time" min="06:00" max="22:00" step="300" value="${actual.horaInicio}" />
                    <p class="campo-error" data-error-de="horaInicio"></p>
                </div>
                <div class="campo">
                    <label for="h-fin">Hora de fin</label>
                    <input id="h-fin" name="horaFin" type="time" min="06:30" max="23:00" step="300" value="${actual.horaFin}" />
                    <p class="campo-error" data-error-de="horaFin"></p>
                </div>
            </div>
            <p class="campo-resumen" aria-live="polite"></p>
            <div class="campo-fila">
                <div class="campo">
                    <label for="h-local">Local</label>
                    <select id="h-local" name="local">${opcionesLocal}</select>
                </div>
                <div class="campo">
                    <label for="h-lugar">Sala</label>
                    <select id="h-lugar" name="lugar"></select>
                </div>
            </div>
            <div class="campo-fila">
                <div class="campo">
                    <label for="h-instructor">Instructor</label>
                    <input id="h-instructor" name="instructor" list="h-instructores" maxlength="40" autocomplete="off" value="${escapar(actual.instructor)}" />
                    <datalist id="h-instructores">${opcionesInstructor}</datalist>
                    <p class="campo-error" data-error-de="instructor"></p>
                </div>
                <div class="campo">
                    <label for="h-cargo">Cargo o certificación <span class="campo-opcional">(opcional)</span></label>
                    <input id="h-cargo" name="cargo" maxlength="40" autocomplete="off" value="${escapar(actual.cargo)}" />
                </div>
            </div>
            <label class="campo-check">
                <input type="checkbox" name="requiereReserva" ${actual.requiereReserva ? 'checked' : ''} />
                <span>Requiere reserva previa <small>(cupo de 15 atletas)</small></span>
            </label>
            <p class="gestion-error-general" role="alert"></p>
            <div class="gestion-acciones">
                <button type="button" class="gestion-secundario" data-cancelar>Cancelar</button>
                <button type="submit" class="gestion-primario">${editando ? 'Guardar cambios' : 'Crear horario'}</button>
            </div>
        </form>`;

    const formulario = cuerpo.querySelector('form');
    const general = formulario.querySelector('.gestion-error-general');
    const resumen = formulario.querySelector('.campo-resumen');
    const inicio = formulario.elements.horaInicio;
    const fin = formulario.elements.horaFin;
    const selectLocal = formulario.elements.local;
    const selectSala = formulario.elements.lugar;

    // Las salas dependen del local elegido: al cambiar el local se rehace la lista.
    const pintarSalas = (salaElegida) => {
        const local = locales.find((l) => l.nombre === selectLocal.value);
        let opciones = '';
        for (const sala of local.salas) {
            const elegida = sala === salaElegida ? 'selected' : '';
            opciones += `<option value="${escapar(sala)}" ${elegida}>${escapar(sala)}</option>`;
        }
        selectSala.innerHTML = opciones;
    };
    pintarSalas(actual.lugar);
    selectLocal.addEventListener('change', () => pintarSalas(null));

    const reglaFin = () => {
        if (!fin.value) return 'Indica la hora de fin.';
        if (!inicio.value) return null;
        const duracion = aMinutos(fin.value) - aMinutos(inicio.value);
        if (duracion <= 0) return 'Debe ser posterior a la hora de inicio.';
        if (duracion < 30) return 'La clase debe durar al menos 30 minutos.';
        if (duracion > 180) return 'La clase no puede durar más de 3 horas.';
        return null;
    };

    const validar = prepararValidacion(formulario, {
        modalidad: () =>
            leerTexto(formulario, 'modalidad').length < 3
                ? 'Indica la modalidad o el nivel, por ejemplo «Fundamentos».'
                : null,
        horaInicio: () => {
            if (!inicio.value) return 'Indica la hora de inicio.';
            if (inicio.value < '06:00' || inicio.value > '22:00') return 'La academia abre de 06:00 a 22:00.';
            return null;
        },
        horaFin: reglaFin,
        instructor: () =>
            leerTexto(formulario, 'instructor').length < 3 ? 'Escribe el nombre del instructor.' : null,
    });

    // Texto de ayuda: "Turno de tarde / noche · 75 minutos"
    const actualizarResumen = () => {
        if (!inicio.value || !fin.value || reglaFin()) {
            resumen.textContent = '';
            return;
        }
        const turno = turnoDe(inicio.value) === 'MAÑANA' ? 'mañana' : 'tarde / noche';
        const duracion = aMinutos(fin.value) - aMinutos(inicio.value);
        resumen.textContent = `Turno de ${turno} · ${duracion} minutos`;
    };
    inicio.addEventListener('input', () => {
        if (fin.getAttribute('aria-invalid') === 'true') mostrarError(formulario, 'horaFin', reglaFin());
        actualizarResumen();
    });
    fin.addEventListener('input', actualizarResumen);
    actualizarResumen();

    // Si el instructor ya existe y el cargo está vacío, se completa solo.
    const cargo = formulario.elements.cargo;
    formulario.elements.instructor.addEventListener('input', () => {
        const conocido = cargos[leerTexto(formulario, 'instructor')];
        if (conocido && cargo.value.trim() === '') cargo.value = conocido;
    });

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        general.textContent = '';
        if (!validar()) return;
        const datos = {
            id: actual.id,
            disciplina: formulario.elements.disciplina.value,
            modalidad: leerTexto(formulario, 'modalidad'),
            seccion: formulario.elements.seccion.value,
            horaInicio: inicio.value,
            horaFin: fin.value,
            local: selectLocal.value,
            lugar: selectSala.value,
            instructor: leerTexto(formulario, 'instructor'),
            cargo: leerTexto(formulario, 'cargo'),
            requiereReserva: formulario.elements.requiereReserva.checked,
        };
        const conflicto = buscarConflicto(datos, actual.id);
        if (conflicto) {
            general.textContent = conflicto;
            return;
        }
        try {
            const guardado = guardarHorario(datos);
            dialogo.close();
            alGuardar(guardado, editando);
        } catch (error) {
            general.textContent = error.message;
        }
    });

    dialogo.showModal();
    formulario.elements.disciplina.focus();
};

// =============================================================
// FORMULARIO: LOCAL (con mapa para marcar la ubicación)
// =============================================================

export const abrirFormularioLocal = (local, alGuardar) => {
    const editando = Boolean(local);
    // Si es nuevo, el mapa empieza en el centro de Madrid.
    const actual = local || {
        nombre: '',
        direccion: '',
        atencion: 'Lun a Vie 07:00 - 21:00 · Sáb 07:00 - 17:00',
        salas: [],
        lat: 40.4168,
        lng: -3.7038,
    };
    const { dialogo, cuerpo } = crearDialogo(editando ? 'EDITAR LOCAL' : 'NUEVO LOCAL', 'gestion-ancha');

    cuerpo.innerHTML = `
        <form class="gestion-form" novalidate>
            <div class="campo-fila">
                <div class="campo">
                    <label for="l-nombre">Nombre</label>
                    <input id="l-nombre" name="nombre" maxlength="30" autocomplete="off" placeholder="Ej.: Sede Chamberí" value="${escapar(actual.nombre)}" />
                    <p class="campo-error" data-error-de="nombre"></p>
                </div>
                <div class="campo">
                    <label for="l-direccion">Dirección</label>
                    <input id="l-direccion" name="direccion" maxlength="60" autocomplete="off" value="${escapar(actual.direccion)}" />
                    <p class="campo-error" data-error-de="direccion"></p>
                </div>
            </div>
            <div class="campo">
                <label for="l-atencion">Horario de atención</label>
                <input id="l-atencion" name="atencion" maxlength="60" autocomplete="off" value="${escapar(actual.atencion)}" />
                <p class="campo-error" data-error-de="atencion"></p>
            </div>
            <div class="campo">
                <label for="l-salas">Salas</label>
                <textarea id="l-salas" name="salas" rows="3">${escapar(actual.salas.join('\n'))}</textarea>
                <p class="campo-ayuda">Escribe una sala por línea. Ej.: Tatami 1, Ring central…</p>
                <p class="campo-error" data-error-de="salas"></p>
            </div>
            <div class="campo">
                <span class="campo-etiqueta">Ubicación en el mapa</span>
                <div class="mapa-selector"><p class="mapa-cargando">Cargando mapa…</p></div>
                <p class="campo-ayuda">Haz clic en el mapa para colocar el local. También puedes escribir las coordenadas.</p>
                <div class="campo-fila">
                    <div class="campo">
                        <label for="l-lat">Latitud</label>
                        <input id="l-lat" name="lat" type="number" step="0.0001" value="${actual.lat}" />
                    </div>
                    <div class="campo">
                        <label for="l-lng">Longitud</label>
                        <input id="l-lng" name="lng" type="number" step="0.0001" value="${actual.lng}" />
                    </div>
                </div>
                <p class="campo-error" data-error-de="lat"></p>
            </div>
            <p class="gestion-error-general" role="alert"></p>
            <div class="gestion-acciones">
                <button type="button" class="gestion-secundario" data-cancelar>Cancelar</button>
                <button type="submit" class="gestion-primario">${editando ? 'Guardar cambios' : 'Crear local'}</button>
            </div>
        </form>`;

    const formulario = cuerpo.querySelector('form');
    const general = formulario.querySelector('.gestion-error-general');
    const campoLat = formulario.elements.lat;
    const campoLng = formulario.elements.lng;

    const otrosNombres = obtenerLocales()
        .filter((l) => l.id !== actual.id)
        .map((l) => l.nombre);

    // Convierte el texto del área "Salas" en una lista.
    const leerSalas = () =>
        formulario.elements.salas.value
            .split('\n')
            .map((s) => s.trim())
            .filter((s) => s !== '');

    const validar = prepararValidacion(formulario, {
        nombre: () => {
            const nombre = leerTexto(formulario, 'nombre');
            if (nombre.length < 3) return 'Escribe el nombre del local (mínimo 3 caracteres).';
            if (otrosNombres.includes(normalizar(nombre))) return 'Ya existe un local con ese nombre.';
            return null;
        },
        direccion: () =>
            leerTexto(formulario, 'direccion').length < 5 ? 'Escribe la dirección del local.' : null,
        atencion: () =>
            leerTexto(formulario, 'atencion').length < 5 ? 'Indica el horario de atención al público.' : null,
        salas: () => (leerSalas().length === 0 ? 'Añade al menos una sala.' : null),
        lat: () => {
            const lat = Number(campoLat.value);
            const lng = Number(campoLng.value);
            if (campoLat.value === '' || campoLng.value === '') return 'Marca la ubicación en el mapa.';
            if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return 'Las coordenadas no son válidas.';
            return null;
        },
    });

    // ---- Mapa para elegir la ubicación ----
    let marcador = null;
    let mapa = null;

    const iniciarSelector = async () => {
        const contenedor = formulario.querySelector('.mapa-selector');
        let L;
        try {
            L = await cargarLeaflet();
        } catch {
            contenedor.innerHTML = '<p class="mapa-cargando">No se pudo cargar el mapa. Escribe las coordenadas a mano.</p>';
            return;
        }
        if (!dialogo.open) return;
        contenedor.innerHTML = '';
        mapa = L.map(contenedor).setView([Number(campoLat.value), Number(campoLng.value)], editando ? 16 : 12);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
            maxZoom: 19,
        }).addTo(mapa);
        marcador = L.marker([Number(campoLat.value), Number(campoLng.value)], { draggable: true }).addTo(mapa);

        // Clic en el mapa → movemos el marcador y escribimos las coordenadas.
        const ponerUbicacion = (lat, lng) => {
            marcador.setLatLng([lat, lng]);
            campoLat.value = lat.toFixed(5);
            campoLng.value = lng.toFixed(5);
            mostrarError(formulario, 'lat', null);
        };
        mapa.on('click', (e) => ponerUbicacion(e.latlng.lat, e.latlng.lng));
        marcador.on('dragend', () => {
            const posicion = marcador.getLatLng();
            ponerUbicacion(posicion.lat, posicion.lng);
        });
    };

    // Si se escriben las coordenadas a mano, el marcador también se mueve.
    const moverMarcador = () => {
        const lat = Number(campoLat.value);
        const lng = Number(campoLng.value);
        if (!marcador || campoLat.value === '' || campoLng.value === '') return;
        marcador.setLatLng([lat, lng]);
        mapa.panTo([lat, lng]);
    };
    campoLat.addEventListener('change', moverMarcador);
    campoLng.addEventListener('change', moverMarcador);

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        general.textContent = '';
        if (!validar()) return;
        try {
            const guardado = guardarLocal({
                id: actual.id,
                nombre: leerTexto(formulario, 'nombre'),
                direccion: leerTexto(formulario, 'direccion'),
                atencion: leerTexto(formulario, 'atencion'),
                salas: leerSalas(),
                lat: campoLat.value,
                lng: campoLng.value,
            });
            dialogo.close();
            alGuardar(guardado, editando);
        } catch (error) {
            general.textContent = error.message;
        }
    });

    dialogo.addEventListener('close', () => {
        if (mapa) mapa.remove();
    });

    dialogo.showModal();
    formulario.elements.nombre.focus();
    iniciarSelector();
};
