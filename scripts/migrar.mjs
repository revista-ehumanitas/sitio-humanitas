// Migración de ediciones históricas: CSV + carpeta de PDF → contenido del sitio.
//
// Uso (desde la raíz del repositorio; requiere qpdf y poppler-utils: pdfinfo y pdftoppm):
//   node scripts/migrar.mjs --pdfs ./pdfs               # todas las ediciones con PDF disponible
//   node scripts/migrar.mjs --pdfs ./pdfs --solo 9      # una sola edición
//   node scripts/migrar.mjs --pdfs ./pdfs --simular     # valida sin escribir nada
//   --fecha-provisoria AAAA-MM-DD   completa las fechas faltantes (queda marcada en el informe)
//
// Entradas (carpeta migracion/):
//   ediciones.csv       numero,periodo,anio,fecha_publicacion,equipo,verificar
//   piezas.csv          edicion,seccion,titulo,subtitulo,autores,afiliaciones,pag_inicio,pag_fin,verificar
//   desfases.csv        numero,desfase[,desde_pagina]   (página del PDF = página impresa + desfase; por defecto 0).
//                       Con desde_pagina el desfase vale solo desde esa página impresa (p. ej. portada sin numerar).
//   alias-autores.csv   variante,canonico (unifica variantes de un mismo nombre)
// PDF: en la carpeta --pdfs, un archivo por edición cuyo nombre contenga el número
//      (por ejemplo «Revista Estudiantil Humanitas 9.pdf» o «humanitas-09.pdf»).
// Una edición sin periodo, sin fecha_publicacion o sin PDF se informa y se omite: no se inventan datos.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, copyFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const simular = args.includes('--simular');
const dirPdf = resolve(opt('--pdfs') ?? 'pdfs');
const solo = opt('--solo');
const fechaProv = opt('--fecha-provisoria'); // AAAA-MM-DD; solo para ediciones sin fecha; queda anotada en el informe
const MIG = 'migracion';
const SALIDA = 'src/content';

// ── utilidades ───────────────────────────────────────────────────────────
function csv(ruta) {
  if (!existsSync(ruta)) return [];
  const t = readFileSync(ruta, 'utf8').replace(/^﻿/, '');
  const filas = []; let f = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { f.push(c); c = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; f.push(c); c = ''; if (f.some((x) => x !== '')) filas.push(f); f = []; }
    else c += ch;
  }
  if (c !== '' || f.length) { f.push(c); filas.push(f); }
  const [cab, ...resto] = filas;
  return resto.map((r) => Object.fromEntries(cab.map((k, i) => [k.trim(), (r[i] ?? '').trim()])));
}
const q = (s) => JSON.stringify(String(s));
const quitarTildes = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const slugify = (s, max = 60) => {
  let b = quitarTildes(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (b.length > max) b = b.slice(0, max).replace(/-[^-]*$/, '') || b.slice(0, max);
  return b || 'sin-titulo';
};
const pad = (n) => String(n); // la carpeta de cada edición es su número, sin ceros
const sh = (cmd, a) => execFileSync(cmd, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

const MESES = { enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12 };
function fechaDesdePeriodo(periodo, anio) {
  // Propuesta, no dato: último mes del periodo, día 1. Solo se usa con --fecha-desde-periodo.
  const m = [...quitarTildes(periodo.toLowerCase()).matchAll(/[a-z]+/g)].map((x) => MESES[x[0]]).filter(Boolean);
  return m.length ? `${anio}-${String(m[m.length - 1]).padStart(2, '0')}-01` : '';
}

const alias = new Map(csv(`${MIG}/alias-autores.csv`).map((r) => [r.variante.toLowerCase(), r.canonico]));
const desfases = csv(`${MIG}/desfases.csv`).map((r) => ({ numero: r.numero, desfase: Number(r.desfase), desde: Number(r.desde_pagina || 0) }));
/** Desfase que corresponde a una página impresa de la edición: el del tramo más avanzado que ya empezó. */
/** Líneas de «imagenes_extra» para las páginas 2.ª en adelante de una obra de La Galería. */
const extras = (p, slug, nombres) => {
  const n = Number(p.pag_fin) - Number(p.pag_inicio);
  if (n < 1) return '';
  let t = 'imagenes_extra:\n';
  for (let k = 1; k <= n; k++)
    t += `  - imagen: ./${slug}-${k + 1}.jpg\n    alt: ${q(`Página ${k + 1} de la obra «${p.titulo}», de ${nombres.join(' y ')}, en La Galería.`)}\n`;
  return t;
};
const desfaseDe = (numero, pagina) =>
  desfases.filter((d) => d.numero === numero && d.desde <= pagina).sort((a, b) => b.desde - a.desde)[0]?.desfase ?? 0;
const canon = (n) => alias.get(n.trim().toLowerCase()) ?? n.trim();

const ediciones = csv(`${MIG}/ediciones.csv`);
const piezas = csv(`${MIG}/piezas.csv`);
const pdfsDisp = existsSync(dirPdf) ? readdirSync(dirPdf).filter((f) => f.toLowerCase().endsWith('.pdf')) : [];
const buscarPdf = (n) => pdfsDisp.find((f) => new RegExp(`(^|[^0-9])0*${n}([^0-9]|$)`).test(f.replace(/\.pdf$/i, '')));

const problemas = []; const autoresRev = new Map(); const autores = new Map(); let hechas = 0;

// ── proceso ──────────────────────────────────────────────────────────────
for (const ed of ediciones) {
  if (solo && ed.numero !== solo) continue;
  const n = Number(ed.numero), carpeta = join(SALIDA, 'ediciones', pad(n));
  const falta = [];
  if (!ed.periodo) falta.push('periodo');
  if (!ed.fecha_publicacion && fechaProv) { ed.fecha_publicacion = fechaProv; problemas.push(`Edición ${n}: fecha_publicacion PROVISORIA (${fechaProv}); corregir en edicion.md.`); }
  if (!ed.fecha_publicacion) falta.push('fecha_publicacion');
  const pdfEntrada = buscarPdf(ed.numero);
  if (!pdfEntrada) falta.push(`PDF (no hay ningún archivo con «${ed.numero}» en ${dirPdf})`);
  if (falta.length) { problemas.push(`Edición ${n}: se omite. Falta: ${falta.join(', ')}.`); continue; }

  const rutaPdf = join(dirPdf, pdfEntrada);
  let paginasPdf;
  try { paginasPdf = Number(/Pages:\s+(\d+)/.exec(sh('pdfinfo', [rutaPdf]))[1]); }
  catch (e) { problemas.push(`Edición ${n}: no se pudo leer el PDF (${e.message.split('\n')[0]}).`); continue; }
  const mias = piezas.filter((p) => p.edicion === ed.numero);
  const errRango = mias.filter((p) => Number(p.pag_inicio) + desfaseDe(ed.numero, Number(p.pag_inicio)) < 1 || Number(p.pag_fin) + desfaseDe(ed.numero, Number(p.pag_inicio)) > paginasPdf || Number(p.pag_fin) < Number(p.pag_inicio));
  if (errRango.length) {
    problemas.push(`Edición ${n}: se omite. Páginas fuera del PDF (${paginasPdf} páginas): ${errRango.map((p) => `«${p.titulo}» ${p.pag_inicio}-${p.pag_fin}`).join('; ')}. Ajustar migracion/desfases.csv o piezas.csv.`);
    continue;
  }
  const mb = statSync(rutaPdf).size / 1048576;
  if (mb > 24) problemas.push(`Edición ${n}: el PDF pesa ${mb.toFixed(1)} MiB; Cloudflare admite hasta 25 MiB. Comprimirlo antes de publicar.`);

  if (!simular) {
    mkdirSync(join(carpeta, 'articulos'), { recursive: true });
    copyFileSync(rutaPdf, join(carpeta, `humanitas-${String(n).padStart(2, '0')}.pdf`));
    sh('pdftoppm', ['-jpeg', '-jpegopt', 'quality=85', '-r', '110', '-f', '1', '-l', '1', '-singlefile', rutaPdf, join(carpeta, 'portada')]);
    const equipo = ed.equipo.split('|').map((g) => g.trim()).filter(Boolean).map((g) => {
      const i = g.indexOf(':'); const nombres = g.slice(i + 1).split(g.includes(';') ? ';' : ',').map((x) => x.trim()).filter(Boolean);
      return `  - rol: ${q(g.slice(0, i).trim())}\n    nombres: [${nombres.map(q).join(', ')}]`;
    }).join('\n');
    writeFileSync(join(carpeta, 'edicion.md'), `---
numero: ${n}
anio: ${ed.anio}
periodo: ${q(ed.periodo)}
fecha_publicacion: ${ed.fecha_publicacion}
portada: ./portada.jpg
portada_alt: ${q(`Portada de la edición ${n} de la Revista Estudiantil Humanitas.`)}
pdf: humanitas-${String(n).padStart(2, '0')}.pdf
equipo:
${equipo}
estado: publicado
---
`);
  }

  const usados = new Set(); let orden = 0;
  for (const p of mias) {
    const slug0 = slugify(p.titulo); let slug = slug0, k = 2;
    while (usados.has(slug)) slug = `${slug0}-${k++}`;
    usados.add(slug);
    const nombres = p.autores.split(';').map(canon).filter(Boolean);
    const afs = p.afiliaciones.split(';').map((x) => x.trim());
    const slugsAut = nombres.map((nom, i) => {
      const s = slugify(nom, 80);
      const af = afs.length === nombres.length ? afs[i] : (i === 0 && afs.length === 1 ? afs[0] : '');
      const prev = autores.get(s);
      if (!prev) autores.set(s, { nombre: nom, afiliacion: af });
      else if (!prev.afiliacion && af) prev.afiliacion = af;
      if (nom.split(/\s+/).length >= 3) autoresRev.set(s, nom);
      return s;
    });
    const pdfArt = `${slug}.pdf`;
    const desf = desfaseDe(ed.numero, Number(p.pag_inicio));
    if (!simular) {
      sh('qpdf', ['--empty', '--pages', rutaPdf, `${Number(p.pag_inicio) + desf}-${Number(p.pag_fin) + desf}`, '--', join(carpeta, 'articulos', pdfArt)]);
      // La Galería exige imagen: se toma la primera página de la pieza (reemplazable luego por la obra sola).
      const esGaleria = p.seccion === 'la-galeria';
      if (esGaleria) {
        // Una imagen por página de la obra: la primera es «imagen»; las demás, «imagenes_extra».
        for (let k = 0; k <= Number(p.pag_fin) - Number(p.pag_inicio); k++) {
          const pag = String(Number(p.pag_inicio) + desf + k);
          sh('pdftoppm', ['-jpeg', '-jpegopt', 'quality=85', '-r', '110', '-f', pag, '-l', pag, '-singlefile', rutaPdf, join(carpeta, 'articulos', k ? `${slug}-${k + 1}` : slug)]);
        }
      }
      writeFileSync(join(carpeta, 'articulos', `${slug}.md`), `---
titulo: ${q(p.titulo)}
${p.subtitulo ? `subtitulo: ${q(p.subtitulo)}\n` : ''}slug: ${slug}
autores: [${slugsAut.join(', ')}]
seccion: ${p.seccion}
orden: ${++orden}
paginas: { inicio: ${p.pag_inicio}, fin: ${p.pag_fin} }
pdf: ${pdfArt}
${esGaleria ? `imagen: ./${slug}.jpg\nimagen_alt: ${q(`Página de La Galería con la obra «${p.titulo}», de ${nombres.join(' y ')}.`)}\n${extras(p, slug, nombres)}` : ''}estado: publicado
---
`);
    }
    if (p.verificar) problemas.push(`Edición ${n}, «${p.titulo}»: ${p.verificar}`);
  }
  hechas++;
  console.log(`Edición ${n}: ${mias.length} piezas${simular ? ' (simulación)' : ''}.`);
}

if (!simular) {
  mkdirSync(join(SALIDA, 'autores'), { recursive: true });
  for (const [s, a] of autores) {
    const ruta = join(SALIDA, 'autores', `${s}.md`);
    if (existsSync(ruta)) continue; // no pisar autores ya revisados a mano
    writeFileSync(ruta, `---\nnombre: ${q(a.nombre)}\n${a.afiliacion ? `afiliacion: ${q(a.afiliacion)}\n` : ''}---\n`);
  }
}
writeFileSync(`${MIG}/informe-migracion.txt`, [
  `Ediciones procesadas: ${hechas}${simular ? ' (simulación)' : ''}`,
  '', 'PENDIENTES Y NOTAS (revisar antes de publicar):', ...problemas.map((x) => `- ${x}`),
  '', 'AUTORES CON NOMBRE DE TRES PALABRAS O MÁS (completar «nombre_cita» en APA, p. ej. «Lingua Dahan, C.»):',
  ...[...autoresRev.values()].sort().map((x) => `- ${x}`),
].join('\n') + '\n');
console.log(`Informe: ${MIG}/informe-migracion.txt (${problemas.length} notas).`);
