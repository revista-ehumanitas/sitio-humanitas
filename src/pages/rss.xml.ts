// RSS de novedades: un ítem por artículo publicado, del más reciente al más antiguo.
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { articulos, ediciones, autoresDe, url, numeroDeCarpeta, listaNombres, nombreSeccion } from '../lib/contenido';
import { REVISTA } from '../config/revista';

export async function GET(context: APIContext) {
  const eds = await ediciones();
  const fecha = new Map(eds.map((e) => [e.data.numero, e.data.fecha_publicacion]));
  const items = await Promise.all(
    (await articulos()).map(async (a) => ({
      title: a.data.titulo,
      link: url.articulo(a),
      pubDate: fecha.get(numeroDeCarpeta(a.id)),
      author: listaNombres((await autoresDe(a)).map((x) => x.data.nombre)),
      categories: [nombreSeccion(a.data.seccion), ...a.data.palabras_clave],
      description: a.data.resumen ?? `${nombreSeccion(a.data.seccion)}. Edición ${numeroDeCarpeta(a.id)}.`,
    })),
  );
  return rss({
    title: REVISTA.nombre,
    description: `Novedades de la ${REVISTA.nombre}, ${REVISTA.institucion}.`,
    site: context.site!,
    items: items.sort((x, y) => (y.pubDate?.getTime() ?? 0) - (x.pubDate?.getTime() ?? 0)),
    customData: '<language>es</language>',
  });
}
