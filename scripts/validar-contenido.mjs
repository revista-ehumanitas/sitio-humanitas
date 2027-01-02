#!/usr/bin/env node
// Validación de archivos de contenido previa al build (D-008, sección 9).
// Revisa lo que los esquemas no ven: archivos binarios, tamaños, PDFs con
// JavaScript embebido y HTML crudo en el Markdown. Si encuentra un error,
// termina con código 1 y el build no sigue.
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, extname, relative } from 'node:path';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const CONTENIDO = join(RAIZ, 'src/content');
const MiB = 1024 * 1024;
const LIMITES = { pdf: 20 * MiB, imagen: 2 * MiB };
const PERMITIDAS = new Set(['.md', '.pdf', '.jpg', '.jpeg', '.png', '.webp', '.avif']);

const errores = [];
const avisos = [];
const rel = (p) => relative(RAIZ, p);

async function* recorrer(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* recorrer(p);
    else yield p;
  }
}

const FIRMAS = {
  '.pdf': (b) => b.subarray(0, 5).toString('latin1') === '%PDF-',
  '.jpg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  '.png': (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  '.webp': (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP',
  '.avif': (b) => b.subarray(4, 12).toString('latin1').startsWith('ftypavi'),
};
FIRMAS['.jpeg'] = FIRMAS['.jpg'];

// Nombres PDF que indican código o acciones automáticas.
const PDF_PELIGROSO = [/\/JavaScript\b/, /\/JS\b/, /\/Launch\b/, /\/EmbeddedFile\b/, /\/RichMedia\b/];

const PDF_PELIGROSO_JSON = /"\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia)"/;
/** Estructura del PDF como JSON (sin datos de streams) o null si qpdf no está disponible. */
function estructuraPdf(ruta) {
  try { return execFileSync('qpdf', ['--json=2', ruta], { encoding: 'utf8', maxBuffer: 256 * MiB }); } catch { return null; }
}

// HTML crudo en el Markdown: cualquier etiqueta. Se ignoran los bloques de código.
const HTML_CRUDO = /<\/?[a-zA-Z][\w-]*(\s[^>]*)?>|<!--/;

for await (const archivo of recorrer(CONTENIDO)) {
  const ext = extname(archivo).toLowerCase();
  const nombre = rel(archivo);
  if (archivo.endsWith('.gitkeep')) continue;
  if (!PERMITIDAS.has(ext)) {
    errores.push(`${nombre}: tipo de archivo no permitido (${ext || 'sin extensión'}). Solo se aceptan .md, .pdf, .jpg, .png, .webp y .avif.`);
    continue;
  }
  const buf = await readFile(archivo);
  const { size } = await stat(archivo);

  if (ext === '.md') {
    const cuerpo = buf.toString('utf8').replace(/^---[\s\S]*?\n---/, '').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
    const m = cuerpo.match(HTML_CRUDO);
    if (m) errores.push(`${nombre}: contiene HTML crudo («${m[0].slice(0, 40)}»). El texto se escribe solo en Markdown.`);
    continue;
  }
  if (!FIRMAS[ext](buf)) {
    errores.push(`${nombre}: el contenido no corresponde a un archivo ${ext} (¿extensión cambiada?).`);
    continue;
  }
  if (ext === '.pdf') {
    if (size > LIMITES.pdf) errores.push(`${nombre}: pesa ${(size / MiB).toFixed(1)} MiB; el máximo es 20 MiB. Comprimirlo antes de subirlo.`);
    const txt = buf.toString('latin1');
    for (const re of PDF_PELIGROSO) {
      if (!re.test(txt)) continue;
      // La búsqueda sobre bytes crudos puede coincidir por azar dentro de datos comprimidos.
      // Si qpdf está instalado, se confirma sobre la estructura real (sin los datos de los streams).
      const estructura = estructuraPdf(archivo);
      if (estructura !== null && !PDF_PELIGROSO_JSON.test(estructura)) { avisos.push(`${nombre}: coincidencia casual con «${re.source.replace(/\\[/b]/g, '').replace('\\', '')}» dentro de datos comprimidos; la estructura del PDF está limpia (verificado con qpdf).`); break; }
      const patron = re.source.replace(/\\[/b]/g, '').replace('\\', '');
      errores.push(estructura === null
        ? `${nombre}: el PDF contiene «${patron}» en sus bytes y no se pudo confirmar si es código real, porque falta el programa qpdf (instalarlo: https://github.com/qpdf/qpdf/releases o «winget install QPDF.QPDF», y volver a abrir la terminal). Si qpdf está instalado y el error persiste, el PDF tiene código embebido: exportarlo de nuevo sin esas funciones.`
        : `${nombre}: el PDF contiene ${patron} (código o archivos embebidos). Exportarlo de nuevo sin esas funciones.`);
    }
    const autor = txt.match(/\/Author\s*\(([^)]+)\)/);
    if (autor && autor[1].trim()) avisos.push(`${nombre}: los metadatos del PDF incluyen un autor («${autor[1].slice(0, 30)}»). Se limpiarán antes de publicar.`);
  } else if (size > LIMITES.imagen) {
    errores.push(`${nombre}: pesa ${(size / MiB).toFixed(1)} MiB; el máximo para imágenes es 2 MiB.`);
  }
}

// Cada edición: carpeta con el número de edición (1, 2, … 11, 12), con edicion.md y el PDF que declara.
const DIR_ED = join(CONTENIDO, 'ediciones');
for (const e of await readdir(DIR_ED, { withFileTypes: true })) {
  if (!e.isDirectory()) continue;
  const carpeta = join(DIR_ED, e.name);
  if (!/^[1-9]\d{0,2}$/.test(e.name)) {
    errores.push(`${rel(carpeta)}: el nombre de la carpeta tiene que ser el número de edición, sin ceros a la izquierda (por ejemplo: 11).`);
    continue;
  }
  const md = await readFile(join(carpeta, 'edicion.md'), 'utf8').catch(() => null);
  if (!md) {
    errores.push(`${rel(carpeta)}: falta el archivo edicion.md.`);
    continue;
  }
  const numero = md.match(/^numero:\s*(\d+)/m)?.[1];
  if (numero && Number(numero) !== Number(e.name))
    errores.push(`${rel(carpeta)}/edicion.md: «numero: ${numero}» no coincide con el nombre de la carpeta (${e.name}).`);
  const comprobarPdf = async (texto, origen) => {
    const pdf = texto.match(/^pdf:\s*["']?([^"'\s]+)/m)?.[1];
    if (pdf) await stat(join(carpeta, pdf)).catch(() => errores.push(`${origen}: declara «pdf: ${pdf}» pero el archivo no está en ${rel(carpeta)}/.`));
  };
  await comprobarPdf(md, `${rel(carpeta)}/edicion.md`);
  const dirArt = join(carpeta, 'articulos');
  for (const a of await readdir(dirArt).catch(() => [])) {
    if (!a.endsWith('.md')) continue;
    const t = await readFile(join(dirArt, a), 'utf8');
    const ed = t.match(/^edicion:\s*(\d+)/m)?.[1];
    if (ed && Number(ed) !== Number(e.name)) errores.push(`${rel(join(dirArt, a))}: «edicion: ${ed}» no coincide con la carpeta de la edición (${e.name}).`);
    const pdf = t.match(/^pdf:\s*["']?([^"'\s]+)/m)?.[1];
    if (pdf) await stat(join(dirArt, pdf)).catch(() => errores.push(`${rel(join(dirArt, a))}: declara «pdf: ${pdf}» pero el archivo no está en ${rel(dirArt)}/.`));
  }
}

for (const a of avisos) console.warn(`Aviso: ${a}`);
if (errores.length) {
  console.error(`\nLa validación de contenido encontró ${errores.length} problema(s):\n`);
  for (const e of errores) console.error(`  ✗ ${e}`);
  console.error('');
  process.exit(1);
}
console.log('Validación de contenido: sin problemas.');
