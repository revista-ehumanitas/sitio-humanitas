// Acceso al contenido publicado. Solo se publica lo que está en estado «publicado».
import { getCollection, getEntries, type CollectionEntry } from 'astro:content';
import { SECCIONES, SECCION_IDS, type SeccionId } from '../config/secciones';

export type Edicion = CollectionEntry<'ediciones'>;
export type Articulo = CollectionEntry<'articulos'>;
export type Autor = CollectionEntry<'autores'>;

/** Número de edición a partir de la carpeta (p. ej. «002/articulos/x» → 2). */
/** Hay al menos un artículo con palabras clave: mientras no, no se enlaza la página de palabras clave. */
export const hayPalabrasClave = async () => (await articulos()).some((a) => a.data.palabras_clave.length > 0);

export const numeroDeCarpeta = (id: string) => Number(id.split('/')[0]);

export async function ediciones(): Promise<Edicion[]> {
  const todas = await getCollection('ediciones', (e) => e.data.estado === 'publicado');
  return todas.sort((a, b) => b.data.numero - a.data.numero);
}

export async function articulos(): Promise<Articulo[]> {
  const publicadas = new Set((await ediciones()).map((e) => e.data.numero));
  const todos = await getCollection(
    'articulos',
    (a) => a.data.estado === 'publicado' && publicadas.has(numeroDeCarpeta(a.id)),
  );
  return todos.sort(ordenSumario);
}

export function ordenSumario(a: Articulo, b: Articulo) {
  return (
    numeroDeCarpeta(b.id) - numeroDeCarpeta(a.id) ||
    SECCION_IDS.indexOf(a.data.seccion) - SECCION_IDS.indexOf(b.data.seccion) ||
    (a.data.orden ?? a.data.paginas.inicio) - (b.data.orden ?? b.data.paginas.inicio)
  );
}

export const articulosDe = (todos: Articulo[], numero: number) =>
  todos.filter((a) => numeroDeCarpeta(a.id) === numero);

export function porSeccion(lista: Articulo[]) {
  return SECCION_IDS.map((id) => ({
    id,
    ...SECCIONES[id],
    articulos: lista.filter((a) => a.data.seccion === id),
  })).filter((s) => s.articulos.length > 0);
}

export const autoresDe = (a: Articulo) => getEntries(a.data.autores) as Promise<Autor[]>;

export const nombreSeccion = (id: SeccionId) => SECCIONES[id].nombre;

// URLs permanentes (D-007). No cambiar el formato: si hace falta, agregar redirecciones.
export const url = {
  edicion: (n: number) => `/ediciones/${n}/`,
  articulo: (a: Articulo) => `/ediciones/${numeroDeCarpeta(a.id)}/${a.data.slug}/`,
  pdfEdicion: (e: Edicion) => `/ediciones/${e.data.numero}/${e.data.pdf}`,
  pdfArticulo: (a: Articulo) => (a.data.pdf ? `/ediciones/${numeroDeCarpeta(a.id)}/${a.data.pdf}` : undefined),
};

export const fechaLarga = (d: Date) =>
  d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const listaNombres = (nombres: string[]) =>
  nombres.length < 2 ? nombres.join('') : `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`;

/** Slug para URLs de palabras clave y autores: minúsculas, sin tildes, con guiones. */
export const slugificar = (t: string) =>
  t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Artículos relacionados: comparten palabras clave (peso 2) o autores (peso 2) o sección (peso 1). */
export function relacionados(a: Articulo, todos: Articulo[], max = 3) {
  const claves = new Set(a.data.palabras_clave.map(slugificar));
  const autores = new Set(a.data.autores.map((x) => x.id));
  return todos
    .filter((b) => b.id !== a.id)
    .map((b) => ({
      b,
      p:
        2 * b.data.palabras_clave.filter((k) => claves.has(slugificar(k))).length +
        2 * b.data.autores.filter((x) => autores.has(x.id)).length +
        (b.data.seccion === a.data.seccion ? 1 : 0),
    }))
    .filter((x) => x.p > 0)
    .sort((x, y) => y.p - x.p || numeroDeCarpeta(y.b.id) - numeroDeCarpeta(x.b.id))
    .slice(0, max)
    .map((x) => x.b);
}

export const rangoPaginas = (p: { inicio: number; fin: number }) =>
  p.inicio === p.fin ? `p. ${p.inicio}` : `pp. ${p.inicio}-${p.fin}`;
