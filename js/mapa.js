import { obtenerLocales } from './datos.js';
import { clonarPlantilla, ponerTexto } from './plantillas.js';

// ============================================================
// MAPA DE LA PÁGINA NOSOTROS (librería Leaflet)
// Leaflet se carga en index.html con <script>, por eso existe "L".
// Muestra los locales (se gestionan en el panel) y los puntos
// de transporte de abajo. El HTML está en las plantillas de
// pages/nosotros.html.
// ============================================================

// Imágenes del mapa (OpenStreetMap). También las usa el panel de admin.
export const TESELAS = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const ATRIBUCION = '© Colaboradores de OpenStreetMap';

// Puntos de transporte cerca de la sede principal (Goya).
const PUNTOS = [
    { tipo: 'metro', simbolo: 'M', nombre: 'Metro Goya', detalle: 'Metro · Líneas 2 y 4 · 3 min a pie', lat: 40.4243, lng: -3.6757 },
    { tipo: 'metro', simbolo: 'M', nombre: 'Metro Príncipe de Vergara', detalle: 'Metro · Líneas 2 y 9 · 4 min a pie', lat: 40.4223, lng: -3.6802 },
    { tipo: 'bus', simbolo: 'B', nombre: 'Parada de autobús Alcalá - Goya', detalle: 'Autobús · Varias líneas de la EMT · 2 min a pie', lat: 40.4241, lng: -3.6764 },
    { tipo: 'parking', simbolo: 'P', nombre: 'Parking público Felipe II', detalle: 'Parking · Plaza de Felipe II · 5 min a pie', lat: 40.4232, lng: -3.6743 },
];

// Crea el dibujo de un marcador (círculo con una letra) a partir de la plantilla.
const crearIcono = (tipo, simbolo) => {
    const dibujo = clonarPlantilla('plantilla-marcador');
    ponerTexto(dibujo, 'simbolo', simbolo);

    if (tipo === 'academia') {
        return L.divIcon({ className: 'marcador marcador-academia', html: dibujo, iconSize: [44, 44], iconAnchor: [22, 44], popupAnchor: [0, -40] });
    }
    return L.divIcon({ className: 'marcador marcador-' + tipo, html: dibujo, iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14] });
};

// Crea la ventanita que aparece al pulsar un marcador.
const crearPopup = (titulo, detalle) => {
    const popup = clonarPlantilla('plantilla-popup');
    ponerTexto(popup, 'titulo', titulo);
    ponerTexto(popup, 'detalle', detalle);
    return popup;
};

export const iniciarMapa = () => {
    const contenedor = document.getElementById('mapa-academia');
    const listaLocales = document.querySelector('.locales-lista');
    const listaPuntos = document.querySelector('.puntos-lista');
    const locales = obtenerLocales();

    // Si no hay internet, Leaflet no se carga: mostramos un aviso.
    if (typeof L === 'undefined') {
        contenedor.replaceChildren(clonarPlantilla('plantilla-mapa-fallo'));
        return;
    }

    // 1) Crear el mapa centrado en el primer local
    contenedor.replaceChildren();
    const mapa = L.map(contenedor, { scrollWheelZoom: false }).setView([locales[0].lat, locales[0].lng], 16);
    L.tileLayer(TESELAS, { attribution: ATRIBUCION, maxZoom: 19 }).addTo(mapa);

    // 2) Un marcador y un elemento de la lista por cada local
    for (const local of locales) {
        const marcador = L.marker([local.lat, local.lng], { icon: crearIcono('academia', '武'), title: local.nombre });
        marcador.bindPopup(crearPopup(local.nombre, local.direccion));
        marcador.addTo(mapa);

        const item = clonarPlantilla('plantilla-local');
        ponerTexto(item, 'nombre', local.nombre);
        ponerTexto(item, 'direccion', local.direccion);
        ponerTexto(item, 'atencion', local.atencion);
        item.querySelector('[data-campo="ruta"]').href =
            'https://www.google.com/maps/dir/?api=1&destination=' + local.lat + ',' + local.lng;

        // Al pulsar el local en la lista, el mapa viaja hasta él.
        item.querySelector('.punto').addEventListener('click', () => {
            mapa.flyTo([local.lat, local.lng], 16);
            marcador.openPopup();
        });
        listaLocales.append(item);
    }

    // 3) Un marcador y un elemento de la lista por cada punto de transporte
    for (const punto of PUNTOS) {
        const marcador = L.marker([punto.lat, punto.lng], { icon: crearIcono(punto.tipo, punto.simbolo), title: punto.nombre });
        marcador.bindPopup(crearPopup(punto.nombre, punto.detalle));
        marcador.addTo(mapa);

        const item = clonarPlantilla('plantilla-punto');
        ponerTexto(item, 'simbolo', punto.simbolo);
        item.querySelector('[data-campo="simbolo"]').classList.add('punto-' + punto.tipo);
        ponerTexto(item, 'nombre', punto.nombre);
        ponerTexto(item, 'detalle', punto.detalle);

        item.querySelector('.punto').addEventListener('click', () => {
            mapa.flyTo([punto.lat, punto.lng], 17);
            marcador.openPopup();
        });
        listaPuntos.append(item);
    }

    // 4) Si hay varios locales, alejamos el mapa para que se vean todos.
    if (locales.length > 1) {
        const posiciones = locales.map((local) => [local.lat, local.lng]);
        mapa.fitBounds(posiciones, { padding: [50, 50] });
    }

    // La rueda del ratón solo hace zoom después de hacer clic en el mapa.
    mapa.on('click', () => mapa.scrollWheelZoom.enable());
};
