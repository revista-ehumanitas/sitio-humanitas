// Esquemas de contenido. Si falta un dato obligatorio o tiene un formato
// inválido, el build falla e indica el archivo y el campo (en español).
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SECCION_IDS, SECCIONES } from './config/secciones';

/** Mensaje en español según falte el campo o tenga otro tipo. */
const msj = (campo: string, tipo: string) => ({
  error: (iss: { input?: unknown }) =>
    iss.input === undefined
      ? `Falta el campo obligatorio «${campo}».`
      : `El campo «${campo}» tiene que ser ${tipo}.`,
});

const texto = (campo: string) =>
  z.string(msj(campo, 'texto')).trim().min(1, { error: `El campo «${campo}» está vacío.` });

const entero = (campo: string) =>
  z.number(msj(campo, 'un número')).int({ error: `«${campo}» tiene que ser un número entero.` }).positive({ error: `«${campo}» tiene que ser mayor que cero.` });

const estado = z.enum(['borrador', 'publicado'], {
  error: 'El campo «estado» tiene que ser «borrador» o «publicado».',
});

const archivoPdf = (campo: string) =>
  z
    .string(msj(campo, 'el nombre de un archivo PDF'))
    .regex(/^[a-z0-9][a-z0-9-]*\.pdf$/, {
      error: `«${campo}» tiene que ser un nombre de archivo en minúsculas, sin espacios ni tildes, terminado en .pdf (por ejemplo: humanitas-11.pdf).`,
    });

const slug = z
  .string(msj('slug', 'texto'))
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    error: 'El «slug» solo admite minúsculas sin tildes, números y guiones (por ejemplo: dos-hombres-mismo-proposito). Una vez publicado, no se cambia.',
  });

// ── Ediciones: src/content/ediciones/NNN/edicion.md ──────────────────────
const ediciones = defineCollection({
  loader: glob({ pattern: '*/edicion.md', base: './src/content/ediciones' }),
  schema: ({ image }) =>
    z.object({
      numero: entero('numero'),
      volumen: entero('volumen').optional(),
      anio: entero('anio'),
      periodo: texto('periodo').describe('Por ejemplo: «Diciembre 2026 - Enero 2027»'),
      fecha_publicacion: z.coerce.date({ error: 'Falta «fecha_publicacion» o no es una fecha válida (formato AAAA-MM-DD).' }),
      titulo: texto('titulo').optional(),
      portada: image(),
      portada_alt: texto('portada_alt'),
      portada_credito: texto('portada_credito').optional(),
      pdf: archivoPdf('pdf'),
      equipo: z
        .array(
          z.object({ rol: texto('equipo.rol'), nombres: z.array(texto('equipo.nombres')).min(1) }),
          msj('equipo', 'una lista de roles'),
        )
        .default([]),
      estado,
    }),
});

// ── Autores: src/content/autores/slug.md ─────────────────────────────────
// El email no forma parte del esquema: nunca se publica (D-012).
const autores = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/autores' }),
  schema: ({ image }) => z.strictObject(
    {
      nombre: texto('nombre'),
      // Retrato ilustrado, como los del impreso.
      ilustracion: image().optional(),
      ilustracion_alt: texto('ilustracion_alt').optional(),
      // Forma APA «Apellido, N. N.». Si falta, se toma la última palabra como apellido.
      // Completarlo siempre que el apellido sea compuesto (p. ej. «Poncini-Mantegazza, S. U.» o «De Iacovo, M.»).
      nombre_cita: texto('nombre_cita').optional(),
      afiliacion: texto('afiliacion').optional(),
      orcid: z
        .string()
        .regex(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/, { error: '«orcid» tiene que tener el formato 0000-0000-0000-0000.' })
        .optional(),
    },
    { error: (iss) => (iss.code === 'unrecognized_keys' ? `Campo no permitido en un autor: ${iss.keys.join(', ')}. Los emails no se cargan en el sitio.` : undefined) },
  ),
});

// ── Artículos: src/content/ediciones/NNN/articulos/slug.md ───────────────
const articulos = defineCollection({
  // El id se toma de la ruta (p. ej. «002/articulos/slug»), no del campo «slug»,
  // para que el número de edición salga de la carpeta y no haya choques entre ediciones.
  loader: glob({ pattern: '*/articulos/*.md', base: './src/content/ediciones', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: ({ image }) =>
    z
      .object({
        titulo: texto('titulo'),
        subtitulo: texto('subtitulo').optional(),
        slug,
        autores: z.array(reference('autores'), msj('autores', 'una lista de autores')).min(1, { error: 'El artículo necesita al menos un autor en «autores».' }),
        seccion: z.enum(SECCION_IDS, {
          error: `«seccion» tiene que ser una de: ${SECCION_IDS.join(', ')}.`,
        }),
        // Lo escribe el panel de carga para ubicar el archivo; el build verifica que coincida con la carpeta.
        edicion: entero('edicion').optional(),
        orden: entero('orden').optional(),
        resumen: texto('resumen').optional(),
        abstract: texto('abstract').optional(),
        palabras_clave: z.array(texto('palabras_clave')).default([]),
        keywords: z.array(texto('keywords')).default([]),
        idioma: z.enum(['es', 'en', 'pt'], { error: '«idioma» tiene que ser es, en o pt.' }).default('es'),
        paginas: z.object(
          { inicio: entero('paginas.inicio'), fin: entero('paginas.fin') },
          msj('paginas', 'un rango { inicio, fin }'),
        ),
        pdf: archivoPdf('pdf').optional(),
        // Foto que identifica al artículo en «Artículos recientes» (La Galería usa su propia imagen).
        portada: image().optional(),
        portada_alt: texto('portada_alt').optional(),
        imagen: image().optional(),
        imagen_alt: texto('imagen_alt').optional(),
        // Epígrafe de la imagen: lugar, fecha, técnica o título propio dentro de la serie.
        imagen_leyenda: texto('imagen_leyenda').optional(),
        // Otras imágenes de la misma obra (una obra de La Galería puede ocupar varias páginas).
        imagenes_extra: z.array(z.object({ imagen: image(), alt: texto('imagenes_extra.alt'), leyenda: texto('imagenes_extra.leyenda').optional() })).default([]),
        tecnica: texto('tecnica').optional(),
        licencia: texto('licencia').optional(),
        doi: z.string().regex(/^10\.\d{4,9}\/\S+$/, { error: '«doi» tiene que empezar con 10. (por ejemplo: 10.1234/abcd).' }).optional(),
        estado,
      })
      .superRefine((a, ctx) => {
        if (a.paginas.fin < a.paginas.inicio)
          ctx.addIssue({ code: 'custom', path: ['paginas'], message: '«paginas.fin» no puede ser menor que «paginas.inicio».' });
        if (SECCIONES[a.seccion].requiereResumen && !a.resumen)
          ctx.addIssue({ code: 'custom', path: ['resumen'], message: `La sección ${SECCIONES[a.seccion].nombre} exige «resumen».` });
        if (a.seccion === 'la-galeria' && (!a.imagen || !a.imagen_alt))
          ctx.addIssue({ code: 'custom', path: ['imagen'], message: 'Las obras de La Galería necesitan «imagen» e «imagen_alt» (texto alternativo).' });
        if (a.portada && !a.portada_alt)
          ctx.addIssue({ code: 'custom', path: ['portada_alt'], message: 'La portada del artículo necesita «portada_alt» (texto alternativo).' });
        if (a.imagen && !a.imagen_alt)
          ctx.addIssue({ code: 'custom', path: ['imagen_alt'], message: 'Toda imagen necesita «imagen_alt» (texto alternativo).' });
      }),
});

// ── Páginas institucionales: src/content/paginas/slug.md ─────────────────
const paginas = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/paginas' }),
  schema: z.object({
    titulo: texto('titulo'),
    descripcion: texto('descripcion'),
    actualizado: z.coerce.date({ error: '«actualizado» tiene que ser una fecha (AAAA-MM-DD).' }).optional(),
  }),
});

// ── Equipo editorial vigente: src/content/equipo/slug.md ──────────────────
const equipo = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/equipo' }),
  schema: ({ image }) =>
    z.strictObject({
      nombre: texto('nombre'),
      funcion: texto('funcion'),
      institucion: texto('institucion'),
      orden: entero('orden'),
      foto: image().optional(),
      foto_alt: texto('foto_alt').optional(),
    }).superRefine((m, ctx) => {
      if (m.foto && !m.foto_alt) ctx.addIssue({ code: 'custom', path: ['foto_alt'], message: 'La foto necesita «foto_alt» (texto alternativo).' });
    }),
});

export const collections = { ediciones, articulos, autores, paginas, equipo };
