# Guía completa del proyecto Bushido Academy

> Esta guía explica, paso a paso, cómo funciona la página web de Bushido
> Academy. Está escrita para que la pueda entender alguien que recién empieza
> en HTML, CSS y JavaScript.
>
> La idea es que puedas abrir el proyecto, seguir el recorrido de los datos y
> saber exactamente en qué archivo está cada cosa.

---

## Índice

1. [Qué es este proyecto](#1-qué-es-este-proyecto)
2. [Tecnologías que usa](#2-tecnologías-que-usa)
3. [Cómo abrir el proyecto](#3-cómo-abrir-el-proyecto)
4. [Vocabulario mínimo](#4-vocabulario-mínimo)
5. [Mapa de archivos](#5-mapa-de-archivos)
6. [Flujo general de la página](#6-flujo-general-de-la-página)
7. [Arranque de la página pública](#7-arranque-de-la-página-pública)
8. [Módulo por módulo](#8-módulo-por-módulo)
9. [Cómo se guardan los datos](#9-cómo-se-guardan-los-datos)
10. [Flujo de horarios y reservas](#10-flujo-de-horarios-y-reservas)
11. [Flujo del panel administrativo](#11-flujo-del-panel-administrativo)
12. [Flujo de Servicios](#12-flujo-de-servicios)
13. [Flujo del test de disciplina](#13-flujo-del-test-de-disciplina)
14. [Flujo del tema claro/oscuro](#14-flujo-del-tema-clarooscuro)
15. [Ejemplo completo de punta a punta](#15-ejemplo-completo-de-punta-a-punta)
16. [Cómo cambiar cosas comunes](#16-cómo-cambiar-cosas-comunes)
17. [Errores frecuentes y cómo revisarlos](#17-errores-frecuentes-y-cómo-revisarlos)
18. [Limitaciones importantes](#18-limitaciones-importantes)
19. [Orden recomendado para leer el código](#19-orden-recomendado-para-leer-el-código)

---

## 1. Qué es este proyecto

Bushido Academy es una página web para una academia de artes marciales.

Tiene dos partes principales:

1. **El sitio público**, que se abre con `index.html`.
   - Muestra el inicio.
   - Muestra la página de "Nosotros".
   - Muestra las disciplinas en "Servicios".
   - Muestra los horarios.
   - Permite hacer una reserva.
   - Incluye un test para recomendar una disciplina.
   - Permite cambiar entre tema claro y oscuro.

2. **El panel administrativo**, que se abre con `admin.html`.
   - Tiene una contraseña local.
   - Permite crear, editar y eliminar horarios.
   - Permite crear, editar y eliminar disciplinas.
   - Permite ver quién reservó cada clase.
   - Permite eliminar reservas.

La página **no tiene backend ni base de datos**. Todo se guarda en el
`localStorage` del navegador. Eso significa que los datos viven en el mismo
navegador donde se crearon.

---

## 2. Tecnologías que usa

- **HTML**: estructura de las páginas.
- **CSS**: colores, tamaños, distribución y temas claro/oscuro.
- **JavaScript**: lógica, eventos, filtros, formularios y almacenamiento.
- **Módulos ES**: cada archivo `.js` puede importar y exportar funciones.
- **`localStorage`**: guarda horarios, disciplinas y reservas en el navegador.
- **`sessionStorage`**: guarda la sesión del panel mientras la pestaña está abierta.
- **`fetch`**: carga los archivos HTML parciales dentro de `index.html`.
- **`<dialog>`**: se usa para los modales de reserva, test y reglamento.

No se usa React, Angular, Vue, Node.js ni ningún servidor de aplicación. Es un
proyecto de HTML, CSS y JavaScript del lado del navegador.

---

## 3. Cómo abrir el proyecto

El proyecto está hecho **solo con HTML, CSS y JavaScript**. No necesita
instalar programas adicionales, paquetes ni un servidor propio.

1. Abre la carpeta del proyecto.
2. Haz doble clic en `index.html` para ver el sitio público.
3. Para entrar al panel, abre `admin.html` o pulsa el botón **PANEL ADMIN**.
4. La contraseña inicial del panel es:

```text
bushido2024
```

Si tu navegador bloquea la carga de archivos locales, puedes abrir el proyecto
con la opción de vista previa de tu editor de código o publicar la carpeta en
cualquier hosting estático. No hace falta instalar nada adicional.

---

## 4. Vocabulario mínimo

Antes de seguir, conviene tener claras estas palabras:

- **DOM**: la representación que hace el navegador del HTML. JavaScript puede
  leerlo y modificarlo.
- **Selector**: una forma de buscar elementos. Por ejemplo,
  `document.querySelector('.horarios')` busca el primer elemento con la clase
  `horarios`.
- **Evento**: algo que ocurre, como un clic, un envío de formulario o una
  tecla. Se escucha con `addEventListener`.
- **Módulo**: un archivo JavaScript que puede exportar funciones y variables
  para que otros archivos las importen.
- **`innerHTML`**: inserta texto interpretándolo como HTML.
- **`textContent`**: inserta texto plano, sin interpretar etiquetas HTML.
  Es la opción segura para mostrar datos escritos por una persona.
- **`localStorage`**: almacenamiento del navegador que permanece aunque se
  cierre la pestaña.
- **`sessionStorage`**: almacenamiento que se borra al cerrar la pestaña.
- **`fetch`**: pide un archivo del proyecto para cargarlo dentro de la página.
- **JSON**: formato de texto que se usa para guardar listas y objetos en
  `localStorage`.

En este proyecto se usa `textContent` para los textos que vienen de formularios
o de datos guardados. `innerHTML` se usa solo para insertar HTML estático de
las páginas parciales o de los tests.

---

## 5. Mapa de archivos

### Archivos de la raíz

| Archivo | Función |
|---|---|
| `index.html` | Página principal del sitio público. Contiene el encabezado, el contenedor `#contenido`, el pie y el enlace al panel. |
| `admin.html` | Página del panel administrativo. Contiene el login, las pestañas y los formularios. |
| `README.md` | Resumen rápido del proyecto y del panel. |
| `GUIA-PROYECTO.md` | Este documento. |

### Carpeta `pages/`

Son fragmentos HTML que se cargan dentro de `index.html`.

| Archivo | Función |
|---|---|
| `pages/inicio.html` | Contenido de la portada: hero, botones y tarjetas de datos. |
| `pages/nosotros.html` | Contenido de la sección "Nosotros". |
| `pages/servicios.html` | Encabezado de Servicios y contenedor de disciplinas. |
| `pages/horarios.html` | Encabezado, filtros, contenedor de horarios y modal del reglamento. |
| `pages/test.html` | Estructura del modal del test de afinidad marcial. |
| `pages/reserva.html` | Estructura del modal de reserva. |

### Carpeta `css/`

| Archivo | Función |
|---|---|
| `colores.css` | Variables de color para tema claro y oscuro. |
| `style.css` | Estilos generales del sitio y del encabezado. |
| `inicio.css` | Estilos de la portada y brillo de la imagen principal. |
| `nosotros.css` | Estilos de la sección Nosotros. |
| `servicios.css` | Estilos de las tarjetas de disciplinas. |
| `horarios.css` | Estilos de horarios, filtros, grupos y reglamento. |
| `test.css` | Estilos del test. |
| `tutorial.css` | Estilos del tutorial guiado. |
| `reservas.css` | Estilos del modal y formulario de reserva. |
| `admin-base.css` | Estructura general del panel, login, cabecera y pestañas. |
| `admin-formularios.css` | Formularios, campos y filtros del panel. |
| `admin-tarjetas.css` | Tarjetas de horarios, disciplinas y reservas del panel. |

### Carpeta `js/`

| Archivo | Función |
|---|---|
| `js/index.js` | Punto de entrada del sitio público. Importa módulos y conecta los eventos. |
| `js/cambio.js` | Carga un archivo de `pages/` dentro de `#contenido` con `fetch`. |
| `js/navegacion.js` | Marca el botón activo del menú. |
| `js/hamburguesa.js` | Abre y cierra el menú en pantallas pequeñas. |
| `js/tema.js` | Cambia y guarda el tema claro/oscuro. |
| `js/almacen.js` | Capa de datos: lee, guarda y modifica todo en `localStorage`. |
| `js/horario.js` | Datos iniciales de los horarios. |
| `js/disciplinas.js` | Datos iniciales de las disciplinas e iconos disponibles. |
| `js/utilidades.js` | Funciones compartidas: iniciales y fecha actual. |
| `js/renderizarhorario.js` | Pinta horarios, filtros, grupos y totales. |
| `js/renderizarservicios.js` | Pinta las tarjetas de disciplinas en Servicios. |
| `js/reservas.js` | Abre el modal, valida y guarda las reservas del alumno. |
| `js/test.js` | Lógica del test y recomendación de disciplina. |
| `js/preguntas-test.js` | Preguntas, opciones y datos del test. |
| `js/tutorial.js` | Tutorial guiado de la primera visita. |

### Carpeta `js/admin/`

| Archivo | Función |
|---|---|
| `js/admin/auth.js` | Contraseña local y sesión del panel. |
| `js/admin/principal.js` | Punto de entrada del panel, pestañas y vistas. |
| `js/admin/horarios.js` | Crear, editar y eliminar horarios. |
| `js/admin/disciplinas.js` | Crear, editar y eliminar disciplinas. |
| `js/admin/reservas.js` | Ver y eliminar las reservas de los alumnos. |

### Carpetas de recursos

| Carpeta | Función |
|---|---|
| `assets/img/` | Imágenes de la portada, disciplinas y fondo. |
| `assets/icon/` | Iconos SVG usados en botones, beneficios y panel. |

---

## 6. Flujo general de la página

Este es el recorrido grande, sin entrar todavía en detalles:

```text
index.html
  │
  ├── script del tema en <head>
  │      └── lee localStorage "tema" y pone data-tema en <html>
  │
  ├── CSS del sitio
  │
  ├── encabezado con navegación y botón PANEL ADMIN
  │
  ├── #contenido (vacío al principio)
  │
  └── js/index.js
         │
         ├── importa tema, navegación, hamburguesa
         ├── carga pages/inicio.html dentro de #contenido
         ├── inicia el tutorial si es la primera visita
         └── conecta los clics del menú

Al hacer clic en una sección:
  js/index.js
    └── js/cambio.js
          └── fetch pages/seccion.html
                └── inserta el HTML en #contenido
                      └── si es Servicios u Horarios, llama a su renderizador
```

El panel administrativo sigue un camino parecido, pero separado:

```text
admin.html
  │
  ├── script del tema en <head>
  ├── CSS del panel
  └── js/admin/principal.js
         │
         ├── js/admin/auth.js
         │      ├── si hay sesión: muestra el panel
         │      └── si no hay sesión: muestra el login
         │
         └── si se entra:
                ├── inicia horarios
                ├── inicia disciplinas
                ├── inicia reservas
                └── conecta las pestañas
```

La conexión entre el sitio público y el panel es el `localStorage`. Ambos leen
y escriben las mismas claves, siempre dentro del mismo navegador.

---

## 7. Arranque de la página pública

Cuando abres `index.html`, ocurre esto:

### Paso 1: el script del tema

En el `<head>` de `index.html` hay un script pequeño que se ejecuta antes de
cargar los estilos. Lee la clave `tema` de `localStorage` y pone
`data-tema="claro"` o `data-tema="oscuro"` en la etiqueta `<html>`.

Esto se hace así para evitar un parpadeo: si esperara a que cargara todo el
JavaScript, primero se vería un tema y después cambiaría al otro.

### Paso 2: se cargan los CSS

Se cargan los archivos de estilos del sitio. Cada archivo importante importa
`colores.css`, que contiene las variables de color.

### Paso 3: se dibuja el encabezado

El encabezado tiene:

- El título `BUSHIDO ACADEMY`.
- Los botones de navegación.
- El botón del menú hamburguesa.
- El botón de tema.
- El enlace `PANEL ADMIN`.
- El botón de clase gratuita.

El enlace al panel es simplemente un `<a href="./admin.html">`. No hay lógica
JavaScript para cambiar de página: el navegador va a `admin.html` porque es un
enlace normal.

### Paso 4: se carga `js/index.js`

Al final del `<body>` está:

```html
<script src="./js/index.js" type="module"></script>
```

Ese es el punto de entrada del sitio público.

### Paso 5: `js/index.js` importa módulos

Al importar `js/navegacion.js` y `js/hamburguesa.js`, esos archivos se ejecutan
y conectan sus propios eventos. También se importan funciones de tema,
horarios, servicios, test, tutorial y reservas.

### Paso 6: se carga la portada

`js/index.js` termina llamando a:

```js
cargarmodulo('inicio');
iniciarTutorial();
iniciarTema();
```

`cargarmodulo('inicio')` pide `pages/inicio.html`, lo inserta dentro de
`#contenido` y enlaza los botones de reserva que encuentre.

---

## 8. Módulo por módulo

### `js/index.js`

Es el director de orquesta del sitio público.

Lo que hace:

1. Importa los módulos que necesita.
2. Guarda en variables los elementos principales:
   - botones de navegación,
   - botón de clase gratuita,
   - contenedor `#contenido`.
3. Conecta los clics:
   - Inicio, Nosotros, Servicios y Horarios.
   - Botón de clase gratuita.
   - Botón del test.
   - Botones dentro de `#contenido` (por ejemplo, "Ver disciplinas" o el
     reglamento).
4. Carga la portada al iniciar.
5. Inicia el tutorial y el tema.

Una decisión importante: los selectores se guardan en constantes al principio
del archivo. Así no se repite `document.querySelector` dentro de cada evento y
el código es más fácil de leer.

También se guardan referencias a modales que se cargan después, como el
reglamento y el test. Como esos elementos no existen al inicio, se buscan
cuando hacen falta y se guarda la referencia.

### `js/cambio.js`

Se encarga de cambiar el contenido de la página sin recargar el navegador.

Su función principal es `cargarmodulo(pagina)`:

1. Hace `fetch('./pages/' + pagina + '.html')`.
2. Convierte la respuesta en texto.
3. Inserta ese texto dentro de `#contenido`.
4. Llama a `enlazarReservas()` para conectar los botones de reserva de la
   página recién cargada.
5. Sube el scroll al inicio.

Aquí sí se usa `innerHTML` porque el contenido que se inserta es un archivo
HTML estático del propio proyecto, no texto escrito por un usuario.

### `js/navegacion.js`

Recorre los botones del menú y, cuando se hace clic en uno, le quita la clase
`seleccionado` a todos y se la pone al botón pulsado. Es solo un efecto visual.

### `js/hamburguesa.js`

Abre y cierra el menú en pantallas pequeñas:

- Al pulsar el botón hamburguesa, agrega o quita la clase `menu-abierto`.
- Al pulsar una sección, cierra el menú.

### `js/tema.js`

Controla el tema claro/oscuro.

- Lee el tema actual desde `data-tema`.
- Cambia el texto del botón entre sol y luna.
- Guarda la elección en `localStorage` con la clave `tema`.
- Aplica el tema poniendo `document.documentElement.dataset.tema`.

El CSS reacciona a `[data-tema='claro']` para cambiar colores.

### `js/almacen.js`

Es la capa de datos. Ningún otro módulo debería escribir directamente en
`localStorage`; todos pasan por aquí.

Las claves que usa son:

| Clave | Contenido |
|---|---|
| `horariosBushido` | Lista de horarios. |
| `disciplinasBushido` | Lista de disciplinas. |
| `reservasBushido` | Lista de reservas. |

Funciones principales:

- `leerHorarios()`: devuelve los horarios guardados.
- `guardarHorarios(lista)`: guarda una lista completa.
- `agregarHorario(datos)`: crea un horario nuevo con un id.
- `actualizarHorario(id, datos)`: modifica un horario existente.
- `eliminarHorario(id)`: borra un horario.
- Lo mismo para disciplinas.
- `leerReservas()`: devuelve las reservas.
- `guardarReservas(lista)`: guarda las reservas.
- `eliminarReservaPorIndice(indice)`: borra una reserva por su posición.

Cuando una lista no existe en `localStorage`, el módulo copia los datos
iniciales de `js/horario.js` o `js/disciplinas.js` y los guarda. Si la lista
existe pero está vacía, se respeta la lista vacía: eso permite que el
administrador borre todo sin que los datos vuelvan a aparecer.

### `js/horario.js`

Contiene el array `horariosGym`, con los horarios iniciales. Cada horario tiene
los datos que luego se ven en las tarjetas:

- sección,
- días,
- disciplina,
- modalidad,
- hora de inicio y fin,
- turno,
- lugar,
- instructor,
- cargo,
- iniciales,
- texto del botón,
- si requiere reserva.

Los datos iniciales son solo el punto de partida. Si el administrador los
modifica, se guardan en `localStorage` y ya no se vuelven a usar los iniciales.

### `js/disciplinas.js`

Contiene:

- `disciplinasBase`: las cinco disciplinas iniciales.
- `iconosDisponibles`: la lista de iconos que el panel ofrece para elegir.

Cada disciplina tiene:

- `id`,
- `nombre`,
- `descripcion`,
- `beneficio`,
- `icono`,
- `imagen`.

### `js/utilidades.js`

Tiene funciones pequeñas que se usan en varios lugares:

- `obtenerIniciales(nombre)`: saca hasta dos iniciales del instructor.
- `obtenerFechaActual()`: devuelve la fecha y hora en formato legible.

No tiene una función para limpiar HTML porque los textos se insertan con
`textContent`, que ya trata todo como texto normal.

### `js/renderizarhorario.js`

Es el módulo que pinta la sección de horarios.

Lo que hace:

1. Lee los horarios con `leerHorarios()`.
2. Filtra por disciplina y por turno.
3. Agrupa los horarios por sección.
4. Crea las tarjetas con `document.createElement`.
5. Asigna los textos con `textContent`.
6. Pone los ids con `dataset`.
7. Conecta los botones de reserva.
8. Actualiza los contadores de clases y disciplinas.

Los filtros de disciplina se generan a partir de las disciplinas que aparecen
en los horarios. Si el administrador elimina una disciplina, el filtro se
actualiza y, si estaba seleccionada, vuelve a "TODAS".

### `js/renderizarservicios.js`

Pinta las tarjetas de la página Servicios.

1. Lee las disciplinas con `leerDisciplinas()`.
2. Si no hay imagen, usa `./assets/img/Disciplina.png`.
3. Si no hay icono, usa `sports_martial_arts`.
4. Crea la tarjeta, la imagen, los textos y el botón.
5. Inserta la tarjeta en `#lista-disciplinas`.

Si no hay disciplinas, muestra un mensaje de lista vacía.

### `js/reservas.js`

Controla el flujo de reserva del alumno.

Partes importantes:

- `obtenerClases()`: recorre los horarios y crea una clase por cada día. Solo
  toma horarios con `requiereReserva: true`.
- `abrirReserva(idHorario)`: carga `pages/reserva.html` con `fetch`, lo inserta
  en el `<body>` y abre el modal.
- `iniciarReserva(dialogo, idHorario)`: arma el formulario y maneja el envío.
- `enviar(formulario)`: valida nombre, correo y celular; revisa que no exista
  una reserva duplicada; guarda la reserva; muestra la confirmación.
- `enlazarBotonesReservar()`: conecta los botones "Reservar plaza" de las
  tarjetas.
- `enlazarReservas()`: conecta los botones de clase gratuita de las páginas.

El formulario pide:

- nombre completo,
- correo,
- celular,
- clase.

Al confirmar, se guarda un objeto en `reservasBushido` con:

- id,
- idHorario,
- nombre,
- correo,
- teléfono,
- disciplina,
- día,
- hora de inicio,
- hora de fin,
- fecha de la reserva.

**Importante:** el sitio público ya no muestra la lista de reservas de los
alumnos. La única pantalla que muestra esa lista es la pestaña Reservas del
panel administrativo.

### `js/test.js` y `js/preguntas-test.js`

`preguntas-test.js` guarda las preguntas, opciones y disciplinas del test.
`test.js` contiene la lógica:

1. El usuario responde cinco preguntas.
2. Cada respuesta suma puntos a las disciplinas.
3. `recomendar(respuestas)` elige la disciplina con más puntos.
4. Se muestra una tarjeta con la disciplina recomendada.
5. Desde ahí el usuario puede reservar o ir a horarios.

El test es independiente del panel: sus preguntas son datos fijos del código.

### `js/tutorial.js`

Muestra el tutorial de bienvenida la primera vez que se abre la página.

- Usa la clave `tutorialVisto` en `localStorage`.
- Si no existe, abre el tutorial.
- Al cerrarlo, guarda `tutorialVisto = '1'`.
- El botón `?` del encabezado vuelve a abrirlo.

### `js/admin/auth.js`

Controla el acceso al panel.

- `CLAVE_ADMIN` guarda la contraseña local.
- `CLAVE_SESION` guarda el nombre de la clave de sesión.
- Si `sessionStorage` tiene la sesión activa, muestra el panel.
- Si no, muestra la pantalla de acceso.
- Al escribir la contraseña correcta, guarda la sesión y muestra el panel.
- Al pulsar "SALIR", borra la sesión y vuelve al login.

La contraseña inicial es `bushido2024` y se cambia en este archivo.

### `js/admin/principal.js`

Es el punto de entrada del panel.

1. Importa el tema, el acceso y las tres vistas.
2. `mostrarVista(nombre)` oculta todas las vistas y muestra la elegida.
3. `iniciarPestanas()` conecta los botones de las pestañas.
4. `iniciarPanel()` inicia horarios, disciplinas y reservas.
5. `iniciarAcceso()` decide si se ve el login o el panel.

### `js/admin/horarios.js`

Administra los horarios:

- Lee los horarios.
- Pinta una tarjeta por horario.
- Rellena las listas de sugerencias con disciplinas y secciones.
- Abre el formulario para crear o editar.
- Valida los campos.
- Guarda con `agregarHorario` o `actualizarHorario`.
- Elimina con `eliminarHorario`.
- Vuelve a pintar la lista después de cada cambio.

### `js/admin/disciplinas.js`

Administra las disciplinas:

- Pinta una tarjeta por disciplina.
- Carga los iconos disponibles en el `<select>`.
- Abre el formulario para crear o editar.
- Valida nombre, descripción, beneficio, icono e imagen.
- Guarda con `agregarDisciplina` o `actualizarDisciplina`.
- Elimina con `eliminarDisciplina`.
- Vuelve a pintar la lista.

### `js/admin/reservas.js`

Es la única pantalla que muestra las reservas de los alumnos.

- Lee las reservas.
- Crea filtros por disciplina.
- Agrupa las reservas por disciplina, día y horario.
- Muestra nombre, correo, celular y fecha.
- Permite eliminar una reserva.
- Muestra un resumen con la cantidad total.

---

## 9. Cómo se guardan los datos

### Horarios

```json
{
  "id": 1,
  "seccion": "LUNES, MIÉRCOLES Y VIERNES",
  "dias": ["Lunes", "Miércoles", "Viernes"],
  "disciplina": "MUAY THAI",
  "modalidad": "Todos los niveles",
  "horaInicio": "07:30",
  "horaFin": "08:45",
  "turnoFiltro": "MAÑANA",
  "lugar": "TATAMI PRINCIPAL",
  "instructor": "Carlos \"El Toro\" Vega",
  "cargo": "KRU CERTIFICADO WBC",
  "iniciales": "CT",
  "accionText": "RESERVAR PLAZA",
  "requiereReserva": true
}
```

### Disciplinas

```json
{
  "id": 1,
  "nombre": "KARATE DO",
  "descripcion": "El camino de la mano vacía...",
  "beneficio": "Control y Precisión",
  "icono": "electric",
  "imagen": "./assets/img/01_Karate.jpg"
}
```

### Reservas

```json
{
  "id": 1710000000000,
  "idHorario": 1,
  "nombre": "Ana Pérez",
  "correo": "ana@example.com",
  "telefono": "912345678",
  "disciplina": "MUAY THAI",
  "dia": "Lunes",
  "horaInicio": "07:30",
  "horaFin": "08:45",
  "fecha": "01/12/2026 18:30"
}
```

### Claves del navegador

| Clave | Dónde se usa | Qué guarda |
|---|---|---|
| `horariosBushido` | Sitio y panel | Lista de horarios. |
| `disciplinasBushido` | Sitio y panel | Lista de disciplinas. |
| `reservasBushido` | Sitio y panel | Lista de reservas. |
| `tema` | Sitio y panel | `claro` u `oscuro`. |
| `tutorialVisto` | Sitio | Si el tutorial ya se mostró. |
| `accesoAdminBushido` | Panel | Si la sesión está activa. |

---

## 10. Flujo de horarios y reservas

### Ver horarios

1. El usuario pulsa "Horarios" en el menú.
2. `js/index.js` ejecuta `cargarmodulo('horarios')`.
3. `js/cambio.js` carga `pages/horarios.html` dentro de `#contenido`.
4. `js/index.js` llama a `iniciarHorario()`.
5. `js/renderizarhorario.js` lee los horarios de `localStorage`.
6. Filtra, agrupa y crea las tarjetas.
7. Cada tarjeta con reserva tiene un botón con `data-id`.
8. `enlazarBotonesReservar()` conecta esos botones.

### Reservar una clase

1. El usuario pulsa "Reservar plaza".
2. El botón tiene el id del horario en `data-id`.
3. Se llama a `abrirReserva(idHorario)`.
4. Se carga `pages/reserva.html` y se abre el `<dialog>`.
5. `obtenerClases()` crea una clase por cada día del horario.
6. Se muestra el formulario.
7. El usuario escribe nombre, correo y celular.
8. Al enviar, `enviar()` valida los datos.
9. Se revisa que no exista una reserva duplicada con el mismo correo para esa
   clase.
10. Se guarda la reserva en `reservasBushido`.
11. Se muestra la confirmación con el nombre, día, hora y disciplina.
12. El panel administrativo podrá ver esa reserva.

### Ver reservas

Solo desde el panel:

1. Abrir `admin.html`.
2. Entrar con la contraseña.
3. Pulsar la pestaña "Reservas".
4. `js/admin/reservas.js` lee `reservasBushido`.
5. Agrupa por disciplina, día y horario.
6. Muestra los datos de cada alumno.
7. Permite eliminar una reserva.

El sitio público no tiene botón "Mis reservas" ni lista de alumnos. Eso evita
que cualquier visitante vea información de otras personas.

---

## 11. Flujo del panel administrativo

### Entrar al panel

1. El usuario pulsa `PANEL ADMIN` en `index.html`.
2. El navegador abre `admin.html` porque es un enlace normal.
3. `admin.html` carga `js/admin/principal.js`.
4. `principal.js` llama a `iniciarAcceso()`.
5. `auth.js` revisa `sessionStorage`.
6. Si no hay sesión, muestra el formulario de contraseña.
7. Si la contraseña es correcta, guarda la sesión y muestra el panel.
8. `iniciarPanel()` inicia las tres vistas.
9. Se muestra la pestaña Horarios.

### Crear un horario

1. Pulsar "NUEVO HORARIO".
2. Se muestra el formulario.
3. El administrador completa los campos.
4. Al enviar, `leerFormulario()` recoge los datos.
5. `validarFormulario()` revisa que no falte nada importante.
6. `agregarHorario()` crea el registro y lo guarda.
7. Se oculta el formulario y se vuelve a pintar la lista.
8. El horario aparece en el sitio público cuando se abra o recargue Horarios.

### Editar un horario

1. Pulsar "EDITAR" en una tarjeta.
2. `mostrarFormulario(horario)` llena el formulario con los datos actuales.
3. Al guardar, se usa `actualizarHorario(id, datos)`.
4. Se vuelve a pintar la lista.

### Eliminar un horario

1. Pulsar "ELIMINAR".
2. El navegador pide confirmación.
3. `eliminarHorario(id)` lo saca de la lista.
4. Se guarda la lista sin ese horario.
5. Se vuelve a pintar la lista.

### Crear, editar y eliminar disciplinas

El flujo es igual al de horarios, pero con `js/admin/disciplinas.js` y las
funciones de disciplinas de `js/almacen.js`.

### Salir del panel

El botón "SALIR" borra `accesoAdminBushido` de `sessionStorage` y muestra otra
vez el login. No borra los datos de horarios, disciplinas ni reservas.

---

## 12. Flujo de Servicios

1. El usuario pulsa "Servicios".
2. `js/index.js` ejecuta `cargarmodulo('servicios')`.
3. `js/cambio.js` carga `pages/servicios.html`.
4. `js/index.js` llama a `iniciarServicios()`.
5. `js/renderizarservicios.js` lee las disciplinas.
6. Crea una tarjeta por disciplina.
7. Si una disciplina no tiene imagen, usa una imagen por defecto.
8. Si no tiene icono, usa el icono de guante.
9. Inserta las tarjetas en `#lista-disciplinas`.

Por eso, cuando el administrador agrega o edita una disciplina, el cambio se ve
en Servicios al volver a entrar o recargar esa sección.

---

## 13. Flujo del test de disciplina

1. El usuario pulsa "Encuentra tu disciplina".
2. `js/index.js` carga `pages/test.html` y abre el modal.
3. `js/test.js` muestra la primera pregunta.
4. Cada respuesta se guarda en un array.
5. Al terminar, se suman los puntos de cada disciplina.
6. Se muestra la disciplina con mayor puntuación.
7. El usuario puede reservar una clase o ir a horarios.

Las preguntas y los datos están en `js/preguntas-test.js`; la lógica está en
`js/test.js`.

---

## 14. Flujo del tema claro/oscuro

1. Al cargar la página, el script del `<head>` lee `localStorage.tema`.
2. Si no hay tema guardado, usa la preferencia del sistema.
3. Pone `data-tema` en `<html>`.
4. `js/tema.js` actualiza el botón y permite cambiar.
5. Al cambiar, guarda el nuevo tema en `localStorage`.
6. El CSS aplica colores distintos según `[data-tema='claro']`.

El panel administrativo usa el mismo sistema, así que el tema elegido se
mantiene al pasar del sitio al panel.

---

## 15. Ejemplo completo de punta a punta

Supongamos que el administrador quiere agregar Boxeo.

### En el panel

1. Abre `admin.html`.
2. Escribe `bushido2024`.
3. Entra a la pestaña "Disciplinas".
4. Pulsa "NUEVA DISCIPLINA".
5. Escribe:
   - Nombre: `BOXEO`
   - Descripción: `Técnica, reflejos y acondicionamiento.`
   - Beneficio: `Reflejos y potencia`
   - Icono: `fire`
   - Imagen: `./assets/img/04_Kickboxing.jpg`
6. Guarda.
7. La disciplina queda en `localStorage.disciplinasBushido`.

### En Horarios

1. Entra a la pestaña "Horarios".
2. Pulsa "NUEVO HORARIO".
3. Escribe la disciplina `BOXEO`, los días, las horas, el lugar y el
   instructor.
4. Guarda.
5. El horario queda en `localStorage.horariosBushido`.

### En el sitio público

1. Se abre `index.html`.
2. Se entra a Servicios: aparece la tarjeta de Boxeo.
3. Se entra a Horarios: aparece el horario de Boxeo.
4. Se pulsa "Reservar plaza".
5. Se completa el formulario con nombre, correo y celular.
6. Se confirma.
7. La reserva queda en `localStorage.reservasBushido`.

### De vuelta en el panel

1. Se entra a la pestaña "Reservas".
2. Aparece el alumno con su correo, celular, fecha y clase.
3. El administrador puede eliminar esa reserva si hace falta.

Ese es el recorrido completo: **panel → localStorage → sitio público →
reserva → localStorage → panel**.

---

## 16. Cómo cambiar cosas comunes

### Cambiar la contraseña del panel

Abre `js/admin/auth.js` y cambia:

```js
const CLAVE_ADMIN = 'bushido2024';
```

por la contraseña que quieras.

### Cambiar los colores

Abre `css/colores.css`. Ahí están las variables de color para el tema claro y
el oscuro.

### Cambiar la imagen principal

La imagen del inicio se carga en `css/inicio.css`, en la regla
`.inicio1::before`, dentro de `background-image`.

### Cambiar el brillo de la imagen principal

En `css/inicio.css` están:

- `.inicio1::before`: el filtro de brillo.
- `.inicio1::after`: el velo que oscurece o aclara la foto.
- `[data-tema='claro'] .inicio1::before` y `::after`: los mismos ajustes para
  el tema claro.

### Agregar horarios o disciplinas iniciales

- Horarios: `js/horario.js`.
- Disciplinas: `js/disciplinas.js`.

Recuerda que, si ya existen datos guardados en `localStorage`, los datos
iniciales no se vuelven a cargar. Para probar desde cero, borra las claves
correspondientes desde las herramientas del navegador.

### Agregar un icono nuevo

1. Guarda el SVG en `assets/icon/`.
2. Agrega su nombre y descripción en `iconosDisponibles` de
   `js/disciplinas.js`.

### Agregar una página nueva

1. Crea el archivo en `pages/`.
2. Agrega un botón en el menú de `index.html`.
3. Conecta el clic en `js/index.js`.
4. Crea su CSS si hace falta.
5. Si necesita datos dinámicos, crea un módulo renderizador.

---

## 17. Errores frecuentes y cómo revisarlos

### La página se ve vacía o no cargan las secciones

Revisa que:

- `index.html` esté en la carpeta principal del proyecto.
- La carpeta `pages/` esté junto a `index.html`.
- Estés abriendo el proyecto con un navegador moderno.
- La consola del navegador no muestre errores al cargar los módulos.

### Error 404 en `fetch`

Revisa que la ruta coincida con el archivo real. Por ejemplo:

```js
fetch('./pages/horarios.html')
```

La carpeta `pages` debe existir junto a `index.html`.

### El panel no muestra reservas

Las reservas solo se ven en el mismo navegador donde se hicieron. Si reservaste
en otro navegador, otro perfil o modo incógnito, el panel no las verá.

### La contraseña no funciona

Revisa `CLAVE_ADMIN` en `js/admin/auth.js`. La contraseña distingue mayúsculas,
minúsculas y espacios.

### Los cambios del panel no aparecen en el sitio

Vuelve a entrar a la sección o recarga la página. El sitio lee `localStorage`
cuando se abre la sección, no en tiempo real desde otra pestaña.

### Quiero empezar de cero

Desde las herramientas del navegador, en la pestaña Application/Storage, borra
las claves:

- `horariosBushido`
- `disciplinasBushido`
- `reservasBushido`
- `tema`
- `tutorialVisto`
- `accesoAdminBushido`

Al recargar, se volverán a crear los datos iniciales.

### Aparece un 404 de `favicon.ico`

Es un detalle menor: el navegador pide un icono que no existe. No afecta al
funcionamiento de la página.

### Revisar errores

Abre las herramientas del navegador con `F12` y mira:

- **Console**: errores de JavaScript.
- **Network**: archivos que no cargan.
- **Application/Storage**: datos guardados en `localStorage`.

---

## 18. Limitaciones importantes

Este proyecto es una demostración local. Hay que tener claro lo siguiente:

1. **No hay backend**. No hay un servidor que guarde los datos de forma
   central.
2. **Los datos son del navegador**. Si otra persona entra desde otro equipo,
   no verá los horarios, disciplinas ni reservas creadas aquí.
3. **La contraseña es local**. Cualquier persona con acceso al código puede
   verla. No es seguridad real.
4. **Los datos se pueden borrar**. Si se limpia el navegador, se pierden las
   reservas y los cambios.
5. **No hay control de cupos real**. El texto dice 15 cupos, pero el sistema no
   bloquea reservas cuando se llena.
6. **No hay correos automáticos**. La confirmación solo se muestra en pantalla.

Para convertirlo en un sistema real haría falta:

- un backend,
- una base de datos,
- autenticación real,
- control de cupos,
- envío de correos,
- y protección de datos.

---

## 19. Orden recomendado para leer el código

Si eres principiante, este orden te va a ayudar:

1. `index.html`: entiende la estructura general.
2. `js/index.js`: mira qué módulos se importan y qué eventos se conectan.
3. `js/cambio.js`: entiende cómo se cargan las páginas.
4. `pages/inicio.html`: el contenido más simple.
5. `js/tema.js`, `js/navegacion.js` y `js/hamburguesa.js`: módulos pequeños.
6. `js/almacen.js`: la capa de datos.
7. `js/horario.js` y `js/disciplinas.js`: los datos iniciales.
8. `js/renderizarhorario.js`: cómo se pintan los horarios.
9. `js/renderizarservicios.js`: cómo se pintan las disciplinas.
10. `js/reservas.js`: el flujo de reserva.
11. `js/test.js` y `js/preguntas-test.js`: el test.
12. `admin.html`: la estructura del panel.
13. `js/admin/auth.js`: el acceso.
14. `js/admin/principal.js`: las pestañas.
15. `js/admin/horarios.js`, `disciplinas.js` y `reservas.js`: el CRUD.
16. Los CSS: primero `colores.css`, después el CSS de cada sección.

---

## Resumen final

- `index.html` es la puerta del sitio público.
- `js/index.js` conecta todo.
- `pages/` guarda los fragmentos HTML.
- `js/almacen.js` es la única puerta a `localStorage`.
- `js/renderizarhorario.js` y `js/renderizarservicios.js` convierten datos en
  tarjetas.
- `js/reservas.js` guarda las reservas del alumno.
- `admin.html` es la puerta del panel.
- `js/admin/auth.js` controla la contraseña.
- `js/admin/principal.js` controla las pestañas.
- Los módulos de `js/admin/` permiten el CRUD.
- Las reservas se ven únicamente en el panel administrativo.
- Todo vive en el navegador; no hay servidor ni base de datos real.

Con este recorrido ya puedes ubicar cualquier cambio: primero busca si el dato
está en `localStorage`, luego busca qué módulo lo lee y, por último, qué función
lo pinta en pantalla.
