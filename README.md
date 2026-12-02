# Taller-Web-Proyect
Pagina web de la academia de Artes Marciales "Bushido Academy"

Proyecto estático hecho solo con HTML, CSS y JavaScript. No necesita instalar
programas adicionales ni iniciar un servidor propio.

> Guía completa para entender el proyecto paso a paso:
> [GUIA-PROYECTO.md](./GUIA-PROYECTO.md)

## Panel administrativo

El panel se abre con el botón **PANEL ADMIN** del encabezado o entrando a
`admin.html`.

- **Contraseña local inicial:** `bushido2024`
- La contraseña se cambia en `js/admin/auth.js`, en la constante `CLAVE_ADMIN`.
- El acceso usa `sessionStorage`, por lo que se cierra al cerrar la pestaña.
- Los horarios, disciplinas y reservas se guardan en `localStorage`. Esto
  significa que los cambios y las reservas solo se ven en el mismo navegador.
  Para compartirlos entre dispositivos haría falta un backend o una base de
  datos.

### Qué se puede hacer

- Crear, editar y eliminar horarios.
- Crear, editar y eliminar disciplinas con nombre, descripción, beneficio,
  icono e imagen.
- Ver quién reservó cada clase, agrupado por disciplina, día y horario.
- Eliminar reservas guardadas en el navegador.

### Módulos principales

- `js/almacen.js`: lee, guarda y modifica horarios, disciplinas y reservas en
  `localStorage`.
- `js/disciplinas.js`: datos iniciales de las disciplinas e iconos disponibles.
- `js/utilidades.js`: funciones compartidas para obtener iniciales y generar
  la fecha.
- `js/renderizarhorario.js`: pinta las tarjetas y filtros de horarios.
- `js/renderizarservicios.js`: pinta las tarjetas de disciplinas en Servicios.
- `js/reservas.js`: formulario de reserva del lado del alumno. La lista de
  reservas y la cancelación solo se ven en el panel administrativo.
- `js/admin/principal.js`: inicia el panel y controla las pestañas.
- `js/admin/auth.js`: controla la contraseña local del panel.
- `js/admin/horarios.js`: formulario y tarjetas para administrar horarios.
- `js/admin/disciplinas.js`: formulario y tarjetas para administrar disciplinas.
- `js/admin/reservas.js`: lista de alumnos que reservaron cada clase.

### Estilos del panel

- `css/admin-base.css`: estructura, acceso, cabecera, pestañas y botones.
- `css/admin-formularios.css`: formularios, campos y filtros.
- `css/admin-tarjetas.css`: tarjetas de horarios, disciplinas y reservas.
