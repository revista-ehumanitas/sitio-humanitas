// Crea la carpeta de una edición nueva a partir de la plantilla.
//   npm run nueva-edicion
// Pregunta número, período y fecha; copia el PDF completo y la portada si se indican rutas.
// La edición queda en estado «borrador»: no se publica hasta cambiar el estado a «publicado».
import { createInterface } from 'node:readline/promises';
import { mkdirSync, existsSync, copyFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const BASE = 'src/content/ediciones';
const rl = createInterface({ input: process.stdin, output: process.stdout });
const lineas = rl[Symbol.asyncIterator](); // funciona también con entrada redirigida
const preguntar = async (t, def = '') => {
  process.stdout.write(def ? `${t} [${def}]: ` : `${t}: `);
  const { value } = await lineas.next();
  return (value ?? '').trim() || def;
};
const q = (s) => JSON.stringify(String(s));

const ultimo = Math.max(0, ...readdirSync(BASE).filter((d) => /^[1-9]\d{0,2}$/.test(d)).map(Number));
const numero = Number(await preguntar('Número de la edición', String(ultimo + 1)));
if (!Number.isInteger(numero) || numero < 1) { console.error('El número tiene que ser un entero mayor que cero.'); process.exit(1); }
const carpeta = join(BASE, String(numero));
if (existsSync(carpeta)) { console.error(`Ya existe ${carpeta}. No se sobrescribe.`); process.exit(1); }

const periodo = await preguntar('Período impreso en la tapa (por ejemplo: Febrero - Marzo 2027)');
const fecha = await preguntar('Fecha de publicación (AAAA-MM-DD)', new Date().toISOString().slice(0, 10));
const titulo = await preguntar('Título o tema (opcional, Enter para omitir)');
const pdfOrigen = await preguntar('Ruta del PDF completo (Enter para agregarlo después)');
const portadaOrigen = await preguntar('Ruta de la imagen de portada JPG, PNG o WebP (Enter para agregarla después)');
rl.close();

if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) { console.error('La fecha tiene que tener el formato AAAA-MM-DD.'); process.exit(1); }
mkdirSync(join(carpeta, 'articulos'), { recursive: true });
const nombrePdf = `humanitas-${String(numero).padStart(2, '0')}.pdf`;
if (pdfOrigen) copyFileSync(pdfOrigen, join(carpeta, nombrePdf));
let nombrePortada = 'portada.jpg';
if (portadaOrigen) {
  const ext = extname(portadaOrigen).toLowerCase().replace('.jpeg', '.jpg');
  if (!['.jpg', '.png', '.webp'].includes(ext)) { console.error('La portada tiene que ser JPG, PNG o WebP.'); process.exit(1); }
  nombrePortada = `portada${ext}`;
  copyFileSync(portadaOrigen, join(carpeta, nombrePortada));
}

writeFileSync(join(carpeta, 'edicion.md'), `---
numero: ${numero}
anio: ${fecha.slice(0, 4)}
periodo: ${q(periodo)}
fecha_publicacion: ${fecha}
${titulo ? `titulo: ${q(titulo)}\n` : ''}portada: ./${nombrePortada}
portada_alt: ${q(`Portada de la edición ${numero} de la Revista Estudiantil Humanitas.`)}
pdf: ${nombrePdf}
equipo:
  - rol: Coordinador General
    nombres: ["Nombre Apellido"]
  - rol: Comité de Redacción
    nombres: ["Nombre Apellido", "Nombre Apellido"]
estado: borrador
---
`);
console.log(`
Edición creada en ${carpeta} (estado: borrador).
Falta:${pdfOrigen ? '' : `\n  - copiar el PDF completo como ${carpeta}/${nombrePdf}`}${portadaOrigen ? '' : `\n  - copiar la portada como ${carpeta}/${nombrePortada}`}
  - completar el equipo en edicion.md
  - cargar los artículos (carpeta articulos/); los autores van en src/content/autores/
  - cuando todo esté listo, cambiar «estado» a «publicado» y correr npm run validar
`);
