// Copia Sveltia CMS (versión fijada en package.json) a public/admin/cms/ para servirlo desde el propio sitio.
// Se ejecuta antes de dev y de build. Los archivos copiados no se versionan (ver .gitignore).
//
// Sveltia pide por defecto fuentes a cdn.jsdelivr.net, traducciones a unpkg.com y consulta allí si hay una
// versión nueva. Para que el panel no dependa de terceros (ni los exponga), se redirigen a archivos locales
// y se desactiva la consulta. Las sustituciones son exactas: si una versión nueva cambia el código y alguna
// no se aplica, el build falla para revisar el cambio (no se actualiza el panel sin mirar).
import { cpSync, rmSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const raiz = (r) => fileURLToPath(new URL(r, import.meta.url));
const cms = raiz('../node_modules/@sveltia/cms/');
const destino = raiz('../public/admin/cms/');
if (!existsSync(cms)) { console.error('Falta @sveltia/cms. Correr npm install.'); process.exit(1); }
rmSync(destino, { recursive: true, force: true });
mkdirSync(join(destino, 'fuentes'), { recursive: true });

let js = readFileSync(join(cms, 'dist/sveltia-cms.js'), 'utf8');
const cambiar = (de, a) => {
  if (!js.includes(de)) { console.error(`No se pudo aplicar una sustitución en Sveltia CMS (no se encontró «${de.slice(0, 70)}…»). Revisar scripts/copiar-cms.mjs.`); process.exit(1); }
  js = js.split(de).join(a);
};

// Fuentes de la interfaz del panel → archivos propios.
const FUENTES = [
  ['https://cdn.jsdelivr.net/fontsource/fonts/source-sans-3:vf@5.3.1/latin-wght-normal.woff2', '@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2', 'source-sans-3-normal.woff2'],
  ['https://cdn.jsdelivr.net/fontsource/fonts/source-sans-3:vf@5.3.1/latin-wght-italic.woff2', '@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-italic.woff2', 'source-sans-3-italic.woff2'],
  ['https://cdn.jsdelivr.net/fontsource/fonts/material-symbols-outlined:vf@5.3.9/latin-wght-normal.woff2', '@fontsource-variable/material-symbols-outlined/files/material-symbols-outlined-latin-wght-normal.woff2', 'material-symbols.woff2'],
  ['https://cdn.jsdelivr.net/fontsource/fonts/noto-mono@5.3.0/latin-400-normal.woff2', '@fontsource/noto-mono/files/noto-mono-latin-400-normal.woff2', 'noto-mono.woff2'],
];
for (const [url, paquete, nombre] of FUENTES) {
  cambiar(url, `/admin/cms/fuentes/${nombre}`);
  cpSync(raiz(`../node_modules/${paquete}`), join(destino, 'fuentes', nombre));
}
// Traducciones → locales propios.
cambiar('https://unpkg.com/@sveltia/cms@5.0.6/locales', '/admin/cms/locales');
cpSync(join(cms, 'locales'), join(destino, 'locales'), { recursive: true });
// Consulta de versión nueva en unpkg → desactivada (las actualizaciones se hacen con Dependabot).
cambiar('let n=await fetch(`https://unpkg.com/${t}${e?`@${e}`:``}/package.json`);if(!n.ok)return;', 'return;');

writeFileSync(join(destino, 'sveltia-cms.js'), js);
cpSync(join(cms, 'dist/chunks'), join(destino, 'chunks'), { recursive: true, filter: (f) => !f.endsWith('.map') });
console.log('Panel de carga (Sveltia CMS) copiado a public/admin/cms/ sin dependencias externas.');
