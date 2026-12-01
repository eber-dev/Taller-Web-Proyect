# Taller-Web-Proyect
Pagina web de la academia de Artes Marciales "Bushido Academy"

## Cómo abrirla

La web carga sus secciones con `fetch`, así que hay que abrirla desde un
servidor local (por ejemplo, la extensión **Live Server** de VS Code) y no
con doble clic sobre `index.html`.

## Panel de administración (`admin.html`)

Se entra desde el pie de página («Administración») o abriendo `admin.html`.
**PIN de acceso: `2026`** (se cambia en la constante `PIN_ADMIN` de `js/admin.js`).

> Sin servidor, el PIN se comprueba en el navegador: evita que un visitante
> entre por error, pero no es seguridad real. Para eso haría falta un backend.

Secciones:

- **Resumen**: totales, accesos rápidos y «Restablecer datos de ejemplo».
- **Disciplinas**: crear, editar y eliminar. Cada una puede mostrarse u
  ocultarse en la página de Servicios.
- **Horarios**: crear, editar y eliminar. Cada clase se asigna a un local y a
  una sala de ese local. Avisa si la sala o el instructor ya están ocupados.
- **Locales**: crear, editar y eliminar sedes, con sus salas y su ubicación
  (se marca haciendo clic en un mapa). Aparecen en el mapa de Nosotros.

### Dónde se guardan los datos (en vez de Node.js)

Todo se guarda en el navegador con `localStorage`, en la clave `bushidoDatos`
(`{ disciplinas, horarios, locales }`). La primera vez se usan los datos
originales de `js/datos.js` y `js/horario.js`.

Como `localStorage` es de cada navegador, para llevar los datos a otro
ordenador usa **Exportar datos** (descarga un `.json`) y luego
**Importar datos** en el otro navegador.

### Buenas prácticas: cada lenguaje en su archivo

- **HTML solo en `.html`**: las tarjetas, filas de tabla, ventanas y formularios
  están escritos en etiquetas `<template>` (moldes que el navegador no muestra).
  El JS las copia con `clonarPlantilla()` y rellena los huecos marcados con
  `data-campo="..."` usando `textContent` (nunca interpreta HTML, es seguro).
- **CSS solo en `.css`**: no hay `style="..."` ni estilos puestos desde JS.
  Por ejemplo, el icono sol/luna del tema lo elige el CSS según `data-tema`.
- **JS solo en `.js`**: no hay `<script>` con código dentro del HTML
  (el tema inicial está en `js/tema-inicial.js`).

### Archivos

| Archivo | Qué hace |
| --- | --- |
| `admin.html` | Página del panel y **todas sus plantillas** (ventanas, secciones, filas y formularios) |
| `css/admin.css` | Estructura del panel: acceso, menú lateral, tablas y resumen |
| `css/formularios.css` | Ventanas modales, campos, botones y mapa del formulario de locales |
| `css/avisos.css` | Avisos breves (toasts), usados por la web y el panel |
| `js/admin.js` | Acceso con PIN, menú, tablas, eliminar, exportar e importar |
| `js/formularios.js` | Formularios de disciplina, horario y local (crear y editar) con validación |
| `js/ventanas.js` | Abrir/cerrar ventanas modales, confirmar y avisar |
| `js/avisos.js` | Mostrar avisos breves |
| `js/plantillas.js` | Copiar plantillas `<template>` y rellenar sus huecos |
| `js/tema-inicial.js` | Aplicar el tema guardado antes de pintar la página |
| `js/datos.js` | Leer y guardar los datos (único archivo que toca `localStorage`) |
| `js/servicios.js`, `js/renderizarhorario.js`, `js/mapa.js` | La web pública lee los datos y los muestra con las plantillas de `pages/` |

## Mapa de ubicación

En **Nosotros → «Encuéntranos en Madrid»** hay un mapa (Leaflet +
OpenStreetMap, sin clave de API) con todos los locales y los puntos de
transporte cercanos. Los locales se gestionan desde el panel; los puntos de
transporte están en la lista `PUNTOS` de `js/mapa.js`.
