// Lista cerrada de secciones de la revista (D-009).
// Para agregar una sección: sumar una entrada acá, su color en src/styles/secciones.css y su ícono en src/components/Pestana.astro. El orden define el orden del sumario.
export const SECCIONES = {
  entrevistas: {
    nombre: 'Entrevistas',
    descripcion: 'Conversaciones con personas del ámbito académico, cultural y comunitario.',
    requiereResumen: false,
  },
  'el-atril': {
    nombre: 'El Atril',
    descripcion: 'Artículos académicos.',
    requiereResumen: false,
  },
  'el-agora': {
    nombre: 'El Ágora',
    descripcion: 'Ensayos y crónicas.',
    requiereResumen: false,
  },
  'la-resena': {
    nombre: 'La Reseña',
    descripcion: 'Reseñas de obras literarias, cinematográficas y de otro tipo.',
    requiereResumen: false,
  },
  'el-aleph': {
    nombre: 'El Aleph',
    descripcion: 'Narrativa y poesía.',
    requiereResumen: false,
  },
  'laboratorio-de-ficcion': {
    nombre: 'Laboratorio de Ficción',
    descripcion: 'Sección eventual: ficción nacida de convocatorias ocasionales y talleres de escritura.',
    requiereResumen: false,
  },
  'la-galeria': {
    nombre: 'La Galería',
    descripcion: 'Obras visuales.',
    requiereResumen: false,
  },
} as const;

export type SeccionId = keyof typeof SECCIONES;
export const SECCION_IDS = Object.keys(SECCIONES) as [SeccionId, ...SeccionId[]];
