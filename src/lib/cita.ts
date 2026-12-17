// Referencia bibliográfica en formato APA 7.ª edición (versión en español).
// Ejemplo: Quiroga, A., y Ibarra, T. (2025). Título: Subtítulo. Revista Estudiantil Humanitas, (2), 3–12. https://…
import { REVISTA } from '../config/revista';

const iniciales = (nombres: string) =>
  nombres
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n.split('-').map((p) => `${p[0].toUpperCase()}.`).join('-'))
    .join(' ');

/** «Santiago Uriel Poncini» → «Poncini, S. U.». Un solo nombre se deja como está. */
export function nombreApa(nombre: string, nombreCita?: string) {
  if (nombreCita) return nombreCita;
  const partes = nombre.trim().split(/\s+/);
  if (partes.length === 1) return partes[0];
  const apellido = partes.pop()!;
  return `${apellido}, ${iniciales(partes.join(' '))}`;
}

/** Lista de autores según APA 7: «A», «A y B», «A, B y C»; con coma antes de «y» si la forma termina en punto. */
export function listaApa(autores: string[]) {
  if (autores.length === 1) return autores[0];
  if (autores.length <= 20) return `${autores.slice(0, -1).join(', ')}, y ${autores.at(-1)}`;
  return `${autores.slice(0, 19).join(', ')}, … ${autores.at(-1)}`;
}

const conPunto = (t: string) => (/[.?!]$/.test(t) ? t : `${t}.`);

export interface DatosCita {
  autores: { nombre: string; nombre_cita?: string }[];
  anio: number;
  titulo: string;
  subtitulo?: string;
  numero: number;
  paginas: { inicio: number; fin: number };
  url: string;
  doi?: string;
}

export function citaApa(d: DatosCita) {
  const autores = listaApa(d.autores.map((a) => nombreApa(a.nombre, a.nombre_cita)));
  const titulo = conPunto(d.subtitulo ? `${d.titulo}: ${d.subtitulo}` : d.titulo);
  const pags = d.paginas.inicio === d.paginas.fin ? `${d.paginas.inicio}` : `${d.paginas.inicio}–${d.paginas.fin}`;
  const enlace = d.doi ? `https://doi.org/${d.doi}` : d.url;
  const inicio = `${conPunto(autores)} (${d.anio}). ${titulo} `;
  const fin = `, (${d.numero}), ${pags}. ${enlace}`;
  return {
    texto: `${inicio}${REVISTA.nombre}${fin}`,
    // Partes para renderizar con el nombre de la revista en cursiva.
    partes: { inicio, revista: REVISTA.nombre, fin },
  };
}
