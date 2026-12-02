import { leerHorarios, leerReservas, guardarReservas } from './almacen.js';
import { obtenerFechaActual } from './utilidades.js';

// Lista de clases que se pueden reservar: una por cada día de cada horario.
// Se arma cada vez que se abre el formulario para leer los cambios del panel.
const obtenerClases = () => {
    const clases = [];
    const horarios = leerHorarios();

    for (const horario of horarios) {
        if (!horario.requiereReserva) continue;
        if (!Array.isArray(horario.dias)) continue;

        for (const dia of horario.dias) {
            clases.push({
                idHorario: horario.id,
                disciplina: horario.disciplina,
                dia: dia,
                horaInicio: horario.horaInicio,
                horaFin: horario.horaFin,
            });
        }
    }

    return clases;
};

export const iniciarReserva = (dialogo, idHorario) => {
    const titulo = dialogo.querySelector('#reserva-titulo');
    const contenido = dialogo.querySelector('#reserva-contenido');
    const clases = obtenerClases();
    const cerrar = () => dialogo.close();

    // Crea un campo de texto con su etiqueta. El texto se asigna con textContent.
    const crearCampo = (texto, nombre) => {
        const etiqueta = document.createElement('label');
        etiqueta.append(document.createTextNode(texto));

        const entrada = document.createElement('input');
        entrada.name = nombre;

        etiqueta.append(entrada);
        return etiqueta;
    };

    // Pantalla que se muestra después de guardar.
    const mostrarConfirmacion = (reserva) => {
        titulo.textContent = '¡RESERVA CONFIRMADA!';
        contenido.textContent = '';

        const texto = document.createElement('p');
        texto.className = 'reserva-texto';

        const dia = document.createElement('strong');
        dia.textContent = reserva.dia;

        const horario = document.createElement('strong');
        horario.textContent = reserva.horaInicio + ' a ' + reserva.horaFin;

        const disciplina = document.createElement('strong');
        disciplina.textContent = reserva.disciplina;

        texto.append(
            document.createTextNode(
                reserva.nombre + ', te esperamos el ',
            ),
            dia,
            document.createTextNode(' de '),
            horario,
            document.createTextNode(' en '),
            disciplina,
            document.createTextNode('.'),
        );

        const acciones = document.createElement('div');
        acciones.className = 'reserva-actions';

        const salir = document.createElement('button');
        salir.type = 'button';
        salir.className = 'reserva-primary salir';
        salir.textContent = 'CERRAR';
        salir.addEventListener('click', cerrar);

        acciones.append(salir);
        contenido.append(texto, acciones);
    };

    // Revisa los datos y, si están bien, guarda la reserva.
    const enviar = (formulario) => {
        const error = contenido.querySelector('.reserva-error');
        const nombre = formulario.nombre.value.trim();
        const correo = formulario.correo.value.trim().toLowerCase();
        const telefono = formulario.telefono.value.trim();
        const posicion = formulario.clase.value;
        const clase = clases[Number(posicion)];

        if (nombre.length < 3) {
            error.textContent = 'Escribe tu nombre completo.';
            return;
        }

        if (!correo.includes('@') || !correo.includes('.')) {
            error.textContent = 'Escribe un correo válido.';
            return;
        }

        if (telefono.length !== 9 || telefono[0] !== '9' || isNaN(telefono)) {
            error.textContent =
                'El celular debe tener 9 números y empezar con 9.';
            return;
        }

        if (clase === undefined) {
            error.textContent = 'Selecciona una clase disponible.';
            return;
        }

        const reservas = leerReservas();

        for (const reserva of reservas) {
            let mismaClase = false;

            if (reserva.idHorario !== undefined && reserva.dia === clase.dia) {
                mismaClase = reserva.idHorario === clase.idHorario;
            } else {
                mismaClase =
                    reserva.disciplina === clase.disciplina &&
                    reserva.dia === clase.dia &&
                    reserva.horaInicio === clase.horaInicio;
            }

            if (reserva.correo === correo && mismaClase) {
                error.textContent = 'Ya reservaste esa clase con este correo.';
                return;
            }
        }

        const nueva = {
            id: Date.now(),
            idHorario: clase.idHorario,
            nombre: nombre,
            correo: correo,
            telefono: telefono,
            disciplina: clase.disciplina,
            dia: clase.dia,
            horaInicio: clase.horaInicio,
            horaFin: clase.horaFin,
            fecha: obtenerFechaActual(),
        };

        reservas.push(nueva);
        guardarReservas(reservas);
        mostrarConfirmacion(nueva);
    };

    // Pantalla con el formulario.
    const mostrarFormulario = () => {
        titulo.textContent = 'RESERVA TU CLASE';
        contenido.textContent = '';

        if (clases.length === 0) {
            const vacio = document.createElement('p');
            vacio.className = 'reserva-vacio';
            vacio.textContent =
                'No hay clases disponibles para reservar en este momento.';

            const acciones = document.createElement('div');
            acciones.className = 'reserva-actions';

            const salir = document.createElement('button');
            salir.type = 'button';
            salir.className = 'reserva-primary salir';
            salir.textContent = 'CERRAR';
            salir.addEventListener('click', cerrar);

            acciones.append(salir);
            contenido.append(vacio, acciones);
            return;
        }

        // Si venimos de una tarjeta, solo mostramos esa clase.
        const posiciones = [];

        for (let i = 0; i < clases.length; i++) {
            const clase = clases[i];
            if (idHorario !== 0 && clase.idHorario !== idHorario) continue;
            posiciones.push(i);
        }

        // Si el horario ya no existe, mostramos todas las clases disponibles.
        if (posiciones.length === 0 && idHorario !== 0) {
            for (let i = 0; i < clases.length; i++) {
                posiciones.push(i);
            }
        }

        const formulario = document.createElement('form');
        formulario.className = 'reserva-form';
        formulario.noValidate = true;

        const campoNombre = crearCampo('Nombre completo', 'nombre');

        const campoCorreo = crearCampo('Correo', 'correo');
        const entradaCorreo = campoCorreo.querySelector('input');
        entradaCorreo.type = 'email';

        const campoTelefono = crearCampo('Celular', 'telefono');
        const entradaTelefono = campoTelefono.querySelector('input');
        entradaTelefono.maxLength = 9;
        entradaTelefono.placeholder = '9XXXXXXXX';

        const etiquetaClase = document.createElement('label');
        etiquetaClase.append(document.createTextNode('Clase'));

        const selectorClase = document.createElement('select');
        selectorClase.name = 'clase';

        for (const posicion of posiciones) {
            const clase = clases[posicion];

            const opcion = document.createElement('option');
            opcion.value = posicion;
            opcion.textContent =
                clase.disciplina +
                ' · ' +
                clase.dia +
                ' · ' +
                clase.horaInicio +
                ' - ' +
                clase.horaFin;

            selectorClase.append(opcion);
        }

        etiquetaClase.append(selectorClase);

        const error = document.createElement('p');
        error.className = 'reserva-error';

        const acciones = document.createElement('div');
        acciones.className = 'reserva-actions';

        const confirmar = document.createElement('button');
        confirmar.type = 'submit';
        confirmar.className = 'reserva-primary';
        confirmar.textContent = 'CONFIRMAR RESERVA';

        acciones.append(confirmar);

        formulario.append(
            campoNombre,
            campoCorreo,
            campoTelefono,
            etiquetaClase,
            error,
            acciones,
        );

        formulario.addEventListener('submit', (evento) => {
            evento.preventDefault();
            enviar(formulario);
        });

        contenido.append(formulario);
    };

    dialogo.querySelector('.reserva-close').addEventListener('click', cerrar);
    dialogo.addEventListener('close', () => {
        dialogo.remove();
    });
    dialogo.showModal();

    mostrarFormulario();
};

// Carga pages/reserva.html y abre el modal, igual que se hace con el test.
export const abrirReserva = async (idHorario) => {
    if (document.querySelector('.reserva-modal')) return;
    const respuesta = await fetch('./pages/reserva.html');
    if (!respuesta.ok) return;
    if (document.querySelector('.reserva-modal')) return;
    const contenedor = document.createElement('div');
    contenedor.innerHTML = await respuesta.text();
    const dialogo = contenedor.firstElementChild;
    document.body.append(dialogo);
    iniciarReserva(dialogo, idHorario);
};

// Botones "Reservar plaza" de las tarjetas (se vuelven a crear al filtrar).
export const enlazarBotonesReservar = () => {
    const botones = document.querySelectorAll('.btn-reservar');
    for (const boton of botones) {
        if (boton.classList.contains('btn-libre')) continue;
        boton.addEventListener('click', () => {
            abrirReserva(Number(boton.dataset.id));
        });
    }
};

// Botones de la página que se acaba de cargar (inicio, servicios y horarios).
export const enlazarReservas = () => {
    const botonesGratis = document.querySelectorAll(
        '.principal, .etiqueta-part2 > button',
    );
    for (const boton of botonesGratis) {
        boton.addEventListener('click', () => {
            abrirReserva(0);
        });
    }
};
