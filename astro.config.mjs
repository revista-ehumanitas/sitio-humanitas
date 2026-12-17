// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';

// Rangos Unicode (los mismos que usa Fontsource) para que el navegador
// descargue solo los subconjuntos que la página necesita.
const R = {
  latin:
    'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  latinExt:
    'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
  greek: 'U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF',
  greekExt: 'U+1F00-1FFF',
};
const dir = './src/assets/fonts/';

/** Listas no vacías, como exige el tipo de las variantes de fuentes.
 * @template T @param {T[]} a @returns {[T, ...T[]]} */
const noVacia = (a) => /** @type {[T, ...T[]]} */ (a);

/**
 * Variantes de una fuente variable (normal + itálica) por subconjunto.
 * @param {string} prefijo
 * @param {Array<[string, string]>} subsets
 */
function variable(prefijo, subsets) {
  return noVacia(subsets.flatMap(([archivo, rango]) =>
    /** @type {const} */ (['normal', 'italic']).map((style) => ({
      src: noVacia([`${dir}${prefijo}-${archivo}-opsz-${style}.woff2`]),
      weight: '300 800',
      style,
      unicodeRange: noVacia([rango]),
    })),
  ));
}

export default defineConfig({
  // Se reemplaza por el dominio definitivo cuando se resuelva el hosting.
  site: process.env.SITE_URL ?? 'https://humanitas.example',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
  integrations: [sitemap()],
  // Sin resaltado de código: Shiki usa estilos en línea, incompatibles con la CSP estricta.
  // Notas al pie en español. El HTML crudo del Markdown lo rechaza
  // scripts/validar-contenido.mjs antes del build (sección 9).
  markdown: {
    syntaxHighlight: false,
    processor: satteri({
      features: {
        gfm: { footnotes: { label: 'Notas', backContent: '↩', backLabel: 'Volver a la llamada {reference}' } },
      },
    }),
  },
  security: {
    // CSP con hashes generados por Astro: sin 'unsafe-inline' ni 'unsafe-eval'.
    // frame-ancestors no funciona en <meta>: va como header en _headers (fase 4).
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "connect-src 'self'",
        "frame-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
    },
  },
  fonts: [
    {
      name: 'Literata',
      cssVariable: '--fuente-texto',
      provider: fontProviders.local(),
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: variable('literata', [
          ['latin', R.latin],
          ['latin-ext', R.latinExt],
          ['greek', R.greek],
          ['greek-ext', R.greekExt],
        ]),
      },
    },
    {
      name: 'Newsreader',
      cssVariable: '--fuente-titulos',
      provider: fontProviders.local(),
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: variable('newsreader', [
          ['latin', R.latin],
          ['latin-ext', R.latinExt],
        ]),
      },
    },
    {
      name: 'IBM Plex Sans',
      cssVariable: '--fuente-interfaz',
      provider: fontProviders.local(),
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: noVacia([400, 500, 600].flatMap((w) =>
          /** @type {Array<[string, string]>} */ ([
            ['latin', R.latin],
            ['latin-ext', R.latinExt],
          ]).map(([archivo, rango]) => ({
            src: noVacia([`${dir}ibm-plex-sans-${archivo}-${w}-normal.woff2`]),
            weight: w,
            style: /** @type {const} */ ('normal'),
            unicodeRange: noVacia([rango]),
          })),
        )),
      },
    },
  ],
});
