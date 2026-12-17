// Sirve los PDF de cada edición en URLs permanentes:
//   /ediciones/2/humanitas-02.pdf      (edición completa)
//   /ediciones/2/slug-del-articulo.pdf (artículo)
// Los archivos viven en la carpeta de la edición (D-006) y se copian al sitio en el build.
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { ediciones, articulos, numeroDeCarpeta } from '../../../lib/contenido';

export const getStaticPaths = (async () => {
  const rutas = [];
  for (const e of await ediciones()) {
    rutas.push({
      params: { numero: String(e.data.numero), archivo: e.data.pdf.replace(/\.pdf$/, '') },
      props: { ruta: join(dirname(e.filePath!), e.data.pdf) },
    });
  }
  for (const a of await articulos()) {
    if (!a.data.pdf) continue;
    rutas.push({
      params: { numero: String(numeroDeCarpeta(a.id)), archivo: a.data.pdf.replace(/\.pdf$/, '') },
      props: { ruta: join(dirname(a.filePath!), a.data.pdf) },
    });
  }
  const vistas = new Set<string>();
  for (const r of rutas) {
    const clave = `${r.params.numero}/${r.params.archivo}`;
    if (vistas.has(clave)) throw new Error(`Hay dos PDF con el mismo nombre en la edición ${r.params.numero}: ${r.params.archivo}.pdf`);
    vistas.add(clave);
  }
  return rutas;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const datos = await readFile(props.ruta as string);
  return new Response(datos, { headers: { 'Content-Type': 'application/pdf' } });
};
