#!/usr/bin/env node
// Lighthouse en celular sobre un sitio publicado. Criterio de la sección 10: 90 o más en las
// cuatro categorías. Se corre cada página varias veces y se toma la mediana, porque una sola
// corrida oscila. Uso: node scripts/lighthouse-url.mjs https://sitio [corridas]
import { execFileSync } from 'node:child_process';

const base = (process.argv[2] ?? '').replace(/\/$/, '');
const corridas = Number(process.argv[3] ?? 3);
if (!base) { console.error('Falta la dirección del sitio.'); process.exit(2); }
const RUTAS = (process.env.RUTAS ?? '/,/ediciones/,/ediciones/11/,/ediciones/11/dos-dias-una-noche/,/buscar/,/autores/').split(',');
const CATS = ['performance', 'accessibility', 'best-practices', 'seo'];
const mediana = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

let fallos = 0;
for (const ruta of RUTAS) {
  const puntajes = Object.fromEntries(CATS.map((c) => [c, []]));
  for (let i = 0; i < corridas; i++) {
    const salida = execFileSync('npx', ['--yes', 'lighthouse@12', base + ruta, '--quiet', '--output=json', '--output-path=stdout',
      '--chrome-flags=--headless=new --no-sandbox'], { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 });
    const j = JSON.parse(salida);
    for (const c of CATS) puntajes[c].push(Math.round((j.categories[c]?.score ?? 0) * 100));
  }
  const med = Object.fromEntries(CATS.map((c) => [c, mediana(puntajes[c])]));
  const mal = CATS.filter((c) => med[c] < 90);
  if (mal.length) fallos++;
  console.log(`${mal.length ? 'BAJO ' : 'ok   '} ${ruta}  ` + CATS.map((c) => `${c} ${med[c]} (${puntajes[c].join('/')})`).join(' · '));
}
if (fallos) { console.error(`\n${fallos} página(s) con alguna categoría bajo 90 (mediana de ${corridas} corridas).`); process.exit(1); }
console.log('\nLighthouse: todas las páginas con 90 o más en las cuatro categorías.');
