// Índice de búsqueda: Pagefind sobre las páginas de dist/ más el texto de cada PDF de artículo.
// Por qué un script propio: el comando `pagefind` solo lee HTML; acá se suma al artículo el texto de su
// PDF (solo en el índice: las páginas publicadas no cambian), para que la búsqueda llegue al contenido.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import * as pagefind from 'pagefind';
import { extractText, getDocumentProxy } from 'unpdf';

const DIST = 'dist';
const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function* html(dir) {
  for (const n of readdirSync(dir)) {
    const r = join(dir, n);
    if (statSync(r).isDirectory()) yield* html(r);
    else if (n.endsWith('.html')) yield r;
  }
}

async function textoPdf(ruta) {
  try {
    const pdf = await getDocumentProxy(new Uint8Array(readFileSync(ruta)));
    const { text } = await extractText(pdf, { mergePages: true });
    return text.replace(/\s+/g, ' ').trim();
  } catch (e) {
    console.warn(`Aviso: no se pudo leer el texto de ${ruta} (${e.message}). Se indexa solo la ficha.`);
    return '';
  }
}

const { index, errors } = await pagefind.createIndex({ forceLanguage: 'es' });
if (!index) throw new Error(`No se pudo crear el índice: ${errors.join('; ')}`);

let conTexto = 0, sinTexto = 0, paginas = 0;
for (const ruta of html(DIST)) {
  let contenido = readFileSync(ruta, 'utf8');
  const url = '/' + relative(DIST, ruta).replaceAll('\\', '/').replace(/index\.html$/, '');
  // Las páginas de artículo son /ediciones/N/slug/ y su PDF está en /ediciones/N/slug.pdf.
  const pdf = join(DIST, url.replace(/\/$/, '') + '.pdf');
  // En La Galería no se suma: las hojas traen texto de otras obras o restos ocultos de la plantilla, y la ficha ya lo tiene.
  const galeria = /data-pagefind-filter="Sección"[^>]*>La Galería</.test(contenido);
  if (!galeria && /^\/ediciones\/[^/]+\/[^/]+\/$/.test(url) && existsSync(pdf) && contenido.includes('data-pagefind-body')) {
    const texto = await textoPdf(pdf);
    if (texto) {
      contenido = contenido.replace('</article>', `<div>${escapar(texto)}</div></article>`);
      conTexto++;
    } else sinTexto++;
  }
  const r = await index.addHTMLFile({ url, content: contenido });
  if (r.errors?.length) throw new Error(`${url}: ${r.errors.join('; ')}`);
  paginas++;
}
const w = await index.writeFiles({ outputPath: join(DIST, 'pagefind') });
if (w.errors?.length) throw new Error(w.errors.join('; '));
await pagefind.close();
console.log(`Índice de búsqueda: ${paginas} páginas leídas; ${conTexto} artículos con el texto de su PDF, ${sinTexto} sin texto (PDF de imagen).`);
