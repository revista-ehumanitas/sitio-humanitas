// Índices derivados del contenido publicado.
import { articulos, slugificar, type Articulo } from './contenido';
export { articulos } from './contenido';
export { nombreApa } from './cita';

/** Palabras clave agrupadas por slug (une «Memoria» y «memoria»). */
export async function indicePalabrasClave() {
  const mapa = new Map<string, { slug: string; etiqueta: string; articulos: Articulo[] }>();
  for (const a of await articulos()) {
    for (const k of a.data.palabras_clave) {
      const slug = slugificar(k);
      if (!slug) continue;
      const item = mapa.get(slug) ?? { slug, etiqueta: k, articulos: [] };
      if (!item.articulos.includes(a)) item.articulos.push(a);
      mapa.set(slug, item);
    }
  }
  return [...mapa.values()].sort((x, y) => x.etiqueta.localeCompare(y.etiqueta, 'es'));
}
