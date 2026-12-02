// Datos iniciales de las disciplinas que ya existen en la página de servicios.
// El panel administrativo puede agregar, editar o eliminar estos registros.

export const disciplinasBase = [
    {
        id: 1,
        nombre: 'KARATE DO',
        descripcion:
            'El camino de la mano vacía. Tradición, disciplina y control absoluto. Domina las bases fundamentales del combate estructurado.',
        beneficio: 'Control y Precisión',
        icono: 'electric',
        imagen: './assets/img/01_Karate.jpg',
    },
    {
        id: 2,
        nombre: 'MUAY THAI',
        descripcion:
            'El arte de las ocho extremidades. Acondicionamiento extremo, poder de impacto y eficacia probada en el ring.',
        beneficio: 'Resistencia Extrema',
        icono: 'fire',
        imagen: './assets/img/02_Muay_Thai.jpg',
    },
    {
        id: 3,
        nombre: 'JIU-JITSU',
        descripcion:
            'El arte suave. Domina el combate en el suelo mediante técnica, palancas y estrangulaciones, neutralizando oponentes más grandes.',
        beneficio: 'Técnica sobre Fuerza',
        icono: 'cognition',
        imagen: './assets/img/03_Jiu_Jitsu.jpg',
    },
    {
        id: 4,
        nombre: 'KICKBOXING',
        descripcion:
            'Velocidad, agilidad y combinaciones explosivas. Un entrenamiento cardiovascular de élite combinado con técnicas de striking precisas.',
        beneficio: 'Agilidad Explosiva',
        icono: 'speed',
        imagen: './assets/img/04_Kickboxing.jpg',
    },
    {
        id: 5,
        nombre: 'DEFENSA PERSONAL',
        descripcion:
            'Técnicas prácticas y eficaces para situaciones reales. Mejora tu consciencia situacional y aprende a protegerte bajo presión.',
        beneficio: 'Seguridad Real',
        icono: 'shield',
        imagen: './assets/img/05_Defensa_Personal.jpg',
    },
];

// Iconos disponibles dentro de la carpeta assets/icon.
export const iconosDisponibles = [
    { valor: 'electric', texto: 'Rayo / Energía' },
    { valor: 'fire', texto: 'Fuego / Intensidad' },
    { valor: 'cognition', texto: 'Mente / Técnica' },
    { valor: 'speed', texto: 'Velocidad' },
    { valor: 'shield', texto: 'Escudo / Defensa' },
    { valor: 'target', texto: 'Objetivo / Precisión' },
    { valor: 'handshake', texto: 'Respeto / Acuerdo' },
    { valor: 'sports_martial_arts', texto: 'Guante / Arte marcial' },
    { valor: 'visibility', texto: 'Visión / Concentración' },
    { valor: 'location', texto: 'Ubicación' },
    { valor: 'share', texto: 'Compartir' },
];
