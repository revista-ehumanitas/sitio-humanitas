// Después del build: escribe en cada PDF de dist/ el título, el idioma y la orden de mostrar el título en la
// pestaña (WCAG 2.4.2 y 3.1.1). Se hace sobre dist/ para que valga también para lo que se cargue desde el panel,
// sin modificar los originales. Usa qpdf, que el build ya necesita. No agrega etiquetas de estructura: eso solo
// se puede hacer al exportar el PDF desde el programa de maquetado.
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const RAIZ = 'dist/ediciones';
const desescapar = (t) => t.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const tmp = mkdtempSync(join(tmpdir(), 'humanitas-'));
let hechos = 0;

function titular(ruta, titulo, idioma) {
  const json = JSON.parse(execFileSync('qpdf', ['--json=2', '--json-key=qpdf', '--json-stream-data=none', ruta], { maxBuffer: 1 << 29 }).toString());
  const [cab, objs] = json.qpdf;
  const trailer = objs.trailer.value;
  const clave = `obj:${trailer['/Root']}`;
  const catalogo = objs[clave].value;
  const info = `${cab.maxobjectid + 1} 0 R`;
  const cambios = {
    [`obj:${info}`]: { value: { '/Title': `u:${titulo}` } },
    [clave]: { value: { ...catalogo, '/Lang': `u:${idioma}`, '/ViewerPreferences': { '/DisplayDocTitle': true } } },
    trailer: { value: { ...trailer, '/Info': info } },
  };
  const f = join(tmp, 'cambios.json');
  writeFileSync(f, JSON.stringify({ qpdf: [{ ...cab, maxobjectid: cab.maxobjectid + 1 }, cambios] }));
  // Sale por la salida estándar y lo escribe Node: en Ubuntu 26.04 (GitHub Actions) AppArmor no deja que qpdf cree
  // archivos con cualquier extensión.
  const nuevo = execFileSync('qpdf', [ruta, `--update-from-json=${f}`, '-'], { maxBuffer: 1 << 26 });
  if (nuevo.subarray(0, 5).toString('latin1') !== '%PDF-') throw new Error(`${ruta}: qpdf no devolvió un PDF.`);
  writeFileSync(ruta, nuevo);
  hechos++;
}

try {
  for (const n of readdirSync(RAIZ).filter((x) => statSync(join(RAIZ, x)).isDirectory())) {
    for (const p of readdirSync(join(RAIZ, n)).filter((x) => x.endsWith('.pdf'))) {
      const pagina = join(RAIZ, n, p.slice(0, -4), 'index.html');
      let titulo = `Revista Estudiantil Humanitas, edición ${n}`;
      let idioma = 'es';
      if (existsSync(pagina)) {
        const h = readFileSync(pagina, 'utf8');
        const m = /<meta name="citation_title" content="([^"]*)"/.exec(h);
        if (!m) throw new Error(`${pagina}: falta citation_title.`);
        titulo = desescapar(m[1]);
        idioma = /<article[^>]* lang="(\w+)"/.exec(h)?.[1] ?? 'es';
      }
      titular(join(RAIZ, n, p), titulo, idioma);
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`PDF con título e idioma: ${hechos}.`);
