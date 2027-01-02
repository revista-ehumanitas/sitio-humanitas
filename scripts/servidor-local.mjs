#!/usr/bin/env node
// Servidor estático mínimo para las pruebas: sirve dist/ como lo haría el hosting
// (index.html por carpeta, 404.html con estado 404). Sin dependencias.
// Uso: node scripts/servidor-local.mjs [puerto]
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const RAIZ = fileURLToPath(new URL('../dist/', import.meta.url));
if (!existsSync(join(RAIZ, '404.html'))) {
  console.error('Falta construir el sitio: no existe la carpeta dist/. Corré primero:\n  npm install\n  npm run build');
  process.exit(1);
}
const PUERTO = Number(process.argv[2] ?? 4321);
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.wasm': 'application/wasm', '.pf_meta': 'application/octet-stream', '.pf_fragment': 'application/octet-stream', '.pf_index': 'application/octet-stream', '.pf_filter': 'application/octet-stream',
};

// Aplica public/_headers (copiado a dist/) con las reglas básicas de Cloudflare:
// patrón con * al final o exacto, y «! Nombre» para quitar un header heredado.
function leerReglas() {
  const f = join(RAIZ, '_headers');
  if (!existsSync(f)) return [];
  const reglas = [];
  let actual = null;
  for (const l of readFileSync(f, 'utf8').split('\n')) {
    if (!l.trim() || l.trim().startsWith('#')) continue;
    if (!/^\s/.test(l)) { actual = { patron: l.trim(), headers: [] }; reglas.push(actual); continue; }
    actual?.headers.push(l.trim());
  }
  return reglas;
}
const REGLAS = leerReglas();
function headersPara(ruta) {
  const h = new Map();
  for (const r of REGLAS) {
    const base = r.patron.replace(/\*$/, '');
    if (!(r.patron.endsWith('*') ? ruta.startsWith(base) : ruta === r.patron)) continue;
    for (const linea of r.headers) {
      if (linea.startsWith('!')) { h.delete(linea.slice(1).trim().toLowerCase()); continue; }
      const i = linea.indexOf(':');
      const n = linea.slice(0, i).trim(); const v = linea.slice(i + 1).trim();
      const k = n.toLowerCase();
      h.set(k, { n, v: h.has(k) ? h.get(k).v + ', ' + v : v });
    }
  }
  return Object.fromEntries([...h.values()].map(({ n, v }) => [n, v]));
}

async function archivo(ruta) {
  const p = normalize(join(RAIZ, decodeURIComponent(ruta)));
  if (!p.startsWith(RAIZ)) return null;
  try {
    const s = await stat(p);
    if (s.isDirectory()) return (await stat(join(p, 'index.html')).catch(() => null)) ? join(p, 'index.html') : null;
    return p;
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  // Como en el hosting: /ruta sin barra redirige a /ruta/ si es una carpeta.
  if (!extname(pathname) && !pathname.endsWith('/') && (await archivo(pathname + '/'))) {
    res.writeHead(301, { Location: pathname + '/', ...headersPara(pathname) }).end();
    return;
  }
  const p = await archivo(pathname);
  if (!p) {
    res.writeHead(404, { 'Content-Type': TIPOS['.html'], ...headersPara(pathname) }).end(await readFile(join(RAIZ, '404.html')));
    return;
  }
  res.writeHead(200, { 'Content-Type': TIPOS[extname(p)] ?? 'application/octet-stream', ...headersPara(pathname) }).end(await readFile(p));
}).listen(PUERTO, () => console.log(`Sirviendo dist/ en http://localhost:${PUERTO}`));
