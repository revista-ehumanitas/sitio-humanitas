# Registro de decisiones

Formato: fecha · decisión · alternativas · motivo. Estado: **firme**, **provisoria** (se confirma con un dato pendiente) o **pendiente**.

---

## D-001 · 2026-12-04 · Astro, sitio estático · firme (actualizada: Astro 7.4, Node 22.23.4 o superior)

- **Alternativas:** Astro 5 (sin soporte a futuro), Eleventy, Hugo.
- **Motivo:** Astro 6 es estable. Su documentación oficial exige Node 22.12.0 o superior (Node 18 y 20 quedaron afuera). Trae estables la API de CSP (hashes automáticos para la CSP estricta de la sección 9) y la API de fuentes (tipografías autoalojadas). Las content collections usan Zod 4 (`import { z } from 'astro/zod'`), así que el build falla si falta un dato.
- **Consecuencia:** se fija `.nvmrc` = `22.12.0` y `engines.node >= 22.12.0`.
- **Actualización 2026-12-04 (fase 1):** al instalar se verificó en npm que la versión estable vigente es **Astro 7.4.14** (Astro 7 salió el 22/06/2026; la última 6.x es la 6.4.8, del 17/06/2026, y ya no recibe actualizaciones). Las instrucciones piden la «versión estable vigente», así que se usa la 7. Astro 7 exige Node 22.23.4 o superior; se fijan `.nvmrc` = `22.23.4` y `engines`. Cambios de la 7 que afectan al proyecto: el Markdown pasa por Sätteri (ver D-015) y el compilador es más estricto con el HTML mal anidado.

## D-002 · 2026-12-04 · Hosting en Cloudflare, con Workers + static assets como primera opción · provisoria (diferida)

- **Alternativas:** Cloudflare Pages, Netlify. GitHub Pages queda descartado porque no permite headers propios.
- **Motivo:** los dos productos de Cloudflare sirven sitios estáticos con `_headers` y tienen el mismo límite de **25 MiB por archivo**. En el plan gratuito permiten 20.000 archivos. Cloudflare está concentrando su desarrollo nuevo en Workers. Se confirma en la fase 1 contra la documentación de ese momento, antes de crear cuentas.
- **Consecuencia:** el PDF de una edición completa no puede superar 25 MiB. Se comprime o va a R2 (ver D-008).
- **Actualización 2026-12-04:** el equipo resuelve el hosting más adelante. Se construye una salida estática, con `_headers` y `_redirects` en el formato que comparten Cloudflare y Netlify, sin atarse a ninguno.

## D-003 · 2026-12-04 · Panel de carga: Sveltia CMS en `/admin` · provisoria (se confirma en la fase 3)

- **Pages CMS:** los editores se invitan por email y no necesitan cuenta de GitHub. Está verificado en su documentación: con `settings.commit.identity: user` el commit registra el nombre y el email del colaborador, y eso se va a activar. En contra: depende de un servicio externo y no permite gestionar colaboradores desde `.pages.yml`.
- **Sveltia CMS:** corre en `/admin` del propio sitio. Cada editor necesita cuenta de GitHub, y para editores no técnicos hace falta desplegar un autenticador OAuth propio (un Worker de Cloudflare con client secret). El otro método, un token personal, no sirve para gente sin perfil técnico. Además, el token del editor queda en el navegador dentro del mismo dominio, lo que vuelve crítico evitar el XSS.
- **Inclinación anterior:** Pages CMS, si quienes cargan no tenían perfil técnico y el equipo rotaba.
- **Actualización 2026-12-04:** cargan 2 o 3 personas con perfil técnico. Se elige **Sveltia CMS**: corre en el propio sitio, sin un servicio de terceros, y sus editores pueden usar cuenta de GitHub. Para mitigar el riesgo del token en el navegador: CSP estricta en todo el sitio, Markdown sin HTML crudo (sección 9) y una CSP propia para `/admin`. La edición directa en Git sigue disponible como alternativa. Pages CMS queda como plan B si el equipo pasa a tener editores sin GitHub.

## D-004 · 2026-12-04 · Pagefind para la búsqueda; sin analítica en v1 · firme

- **Alternativas:** Algolia (servicio externo con tracking), Fuse.js (índice en el cliente que no escala).
- **Motivo:** Pagefind genera un índice estático, no depende de terceros y tiene filtros por edición, año, sección y autor. La analítica sin cookies se decide más adelante, si se pide.

## D-005 · 2026-12-04 · Autores como colección propia, referenciada por slug · provisoria

- **Alternativa:** autores como texto libre dentro de cada artículo.
- **Motivo:** hace falta una página por autor y evitar duplicados («M. Pérez» y «María Pérez»). El artículo guarda `autores: [slug, ...]` y el build falla si el slug no existe. El email se guarda solo si hace falta y nunca se publica (el esquema no lo expone).

## D-006 · 2026-12-04 · Estructura de carpetas por edición · provisoria (se valida contra el CMS elegido)

```
src/content/ediciones/005/
├── edicion.md          metadatos + editorial (cuerpo)
├── portada.webp
├── humanitas-05.pdf    edición completa
└── articulos/
    ├── titulo-del-articulo.md
    └── titulo-del-articulo.pdf
```

- **Riesgo:** no está claro que Pages CMS o Sveltia manejen bien colecciones anidadas por carpeta. Si no lo hacen, la alternativa es tener colecciones planas (`ediciones/`, `articulos/`) donde cada artículo apunta a su edición con `edicion: 5`, y los archivos agrupados por número de edición. Las URLs públicas no cambian en ningún caso.
- **Se decide** en la fase 1 con una prueba de cada CMS sobre la estructura.

## D-007 · 2026-12-04 · URLs permanentes · firme

- `/ediciones/5/` y `/ediciones/5/slug-del-articulo/`. El slug se fija al publicar y no se deriva del título en cada build: si se corrige el título, la URL se mantiene.
- Los cambios de URL se resuelven con `_redirects` (límite de 2.000 estáticas en Cloudflare, de sobra para el volumen previsto).

## D-008 · 2026-12-04 · PDFs dentro del repositorio, con límites · provisoria

- **Límites:** 20 MiB por PDF, por debajo de los 25 MiB de Cloudflare para dejar margen, y 2 MiB por imagen de portada.
- **Validación:** un script de build verifica tipo real (por *magic bytes*, no por extensión), tamaño, ausencia de JavaScript embebido (`/JS`, `/JavaScript`, `/OpenAction`) y metadatos personales (autor, software, rutas).
- **Alternativa:** R2 para los PDFs. Se evalúa si las ediciones completas no se pueden comprimir por debajo de 20 MiB o si el repositorio supera ~1 GB.

## D-009 · 2026-12-04 · Secciones: lista cerrada tomada del impreso · firme

- **Valores:** `el-atril`, `el-agora`, `la-resena`, `el-aleph`, `laboratorio-de-ficcion`, `la-galeria`, cada uno con su nombre visible y una descripción. Se configuran en un solo archivo (`src/config/secciones.ts`).
- **Alternativa:** las genéricas de las instrucciones (ensayo, artículo, reseña…). Se descarta porque la revista ya tiene su propia nomenclatura.
- **La Galería:** sus piezas son de tipo imagen (obra, título, autor, técnica y texto alternativo obligatorio), con cuerpo opcional, para no forzar un resumen académico.
- **Resumen y abstract:** el esquema admite `resumen`, `abstract`, `palabras_clave` y `keywords`. El resumen es obligatorio solo en El Atril.

## D-010 · 2026-12-04 · Migración: dividir el PDF completo por rango de páginas · provisoria

- Cada edición llega como un PDF único. Un script lee una planilla CSV (edición, título, autores, sección, página inicial y final) y genera el PDF de cada pieza con `qpdf --pages`, más su `.md` con los metadatos.
- **Alternativa:** pedir el PDF por artículo exportado desde el programa de maquetación. Es más prolijo, pero suma un paso al equipo.
- Ojo: las páginas impresas no siempre coinciden con las del archivo (por tapa y contratapa). La planilla usa las páginas del PDF y guarda aparte las impresas para la cita.

## D-011 · 2026-12-04 · Identidad: bordó sobre crema, tomada del logo · provisoria (faltan las tipografías del PDF)

- Acento `#A82028` y fondo `#F8F8E8`. El contraste del bordó sobre crema es de 6,75:1 (medido), así que alcanza AA también en texto chico. Se verifica con axe en la fase 4.
- Las tipografías se eligen en la fase 1: si se pueden extraer del PDF, se usan esas o sus equivalentes libres autoalojados; si no, se proponen en las dos direcciones visuales.

## D-012 · 2026-12-04 · Privacidad de autores · firme

- El email de los autores nunca se publica, aunque figure en el PDF.
- Los autores del CUSAM figuran como en el impreso, solo con nombre de pila, y su página de autor no agrega datos. El esquema permite un autor sin apellido ni afiliación.
- Los PDF que se publican pasan por la limpieza de metadatos de D-008. Si el PDF impreso incluye emails de autores, se decide caso por caso con el equipo (no se editan los PDF sin su OK).

## D-013 · 2026-12-04 · Tipografías: Literata para el texto, Newsreader para títulos, IBM Plex Sans para la interfaz · firme (confirmada con D-017)

- **Del impreso:** el PDF de la edición 11 usa Liberation Serif (equivalente métrico de Times) y DejaVu Serif/Sans, maquetado en Scribus. La cabecera «HUMANITAS» es una serif pesada, en bordó `#AE1120` sobre crema `#FFFCE5` (medidos sobre el PDF). Los títulos van en versalitas.
- **Elección:** **Literata**, variable y con eje óptico. Tiene la misma lógica de serif de libro que el impreso, pero está pensada para pantalla y cubre **griego y griego politónico**: la edición 11 cita griego antiguo, y muchas serif (Newsreader incluida) no lo cubren. La dirección B suma **Newsreader** para los títulos. La interfaz usa **IBM Plex Sans**.
- **Cómo:** archivos woff2 versionados en `src/assets/fonts/`, con sus licencias OFL en `licencias/`. Se sirven con la API de fuentes de Astro y el proveedor `local`, separados por subconjunto Unicode para que el griego se descargue solo cuando la página lo usa. No hay peticiones a terceros.
- **Alternativa descartada:** el proveedor Fontsource o Google en el build, porque agrega una dependencia de red al compilar.

## D-014 · 2026-12-04 · Los PDF se sirven desde la carpeta de la edición con un endpoint estático · firme

- `src/pages/ediciones/[numero]/[archivo].pdf.ts` copia al sitio cada PDF declarado en el contenido, con URL permanente `/ediciones/N/archivo.pdf`. Así la carpeta de la edición sigue siendo autocontenida (D-006) sin duplicar archivos en `public/`. Si dos PDF de una edición tienen el mismo nombre, el build falla.

## D-015 · 2026-12-04 · HTML crudo en el Markdown: se rechaza antes del build · firme

- En Astro 7, Sätteri copia el HTML crudo del Markdown tal cual, sin escaparlo. Por eso `scripts/validar-contenido.mjs`, que corre antes de cada build, rechaza cualquier etiqueta HTML fuera de los bloques de código. El build no sigue.
- Probado: un `<script>` agregado a un artículo corta el build con un mensaje que indica el archivo. La CSP estricta queda como segunda barrera.
- El mismo script rechaza:
  - PDF con `/JavaScript`, `/JS`, `/Launch`, `/EmbeddedFile` o `/RichMedia` (probado);
  - archivos cuyo contenido no coincide con la extensión;
  - tipos no permitidos (incluido SVG);
  - PDF de más de 20 MiB e imágenes de más de 2 MiB.
- Las notas al pie se configuraron en español: «Notas» y «Volver a la llamada N».

## D-016 · 2026-12-04 · Ids de artículos por ruta y slug explícito · firme

- El cargador `glob` usa el campo `slug` como id si existe. Se fuerza el id por ruta (`002/articulos/slug`), para que el número de edición salga de la carpeta y dos ediciones puedan tener artículos con el mismo slug. La URL pública usa el campo `slug` (D-007).
- D-006 (carpeta por edición) queda **confirmada para el sitio**. La compatibilidad con Sveltia CMS se prueba en la fase 3.

## D-017 · 2026-12-05 · Dirección visual B, «Sala de lectura» · firme

- Elegida por el responsable técnico entre las dos propuestas de la fase 1 (`capturas/2026-12-04-comparacion-direcciones.png`).
- Diseño:
  - fondo papel claro `#FDFCF9` y bordó `#A3122A` como acento (contraste 7,65:1);
  - títulos en Newsreader y número de edición en itálica fina;
  - sumario con líneas de puntos hasta la página, como el índice de un libro.
- Se borraron la dirección A y el interruptor `DIRECCION`.

## D-018 · 2026-12-05 · Búsqueda: Pagefind con interfaz propia; 'wasm-unsafe-eval' solo en /buscar/ · firme

- Pagefind ejecuta su índice con WebAssembly, que la CSP bloquea salvo con `'wasm-unsafe-eval'`. Esa fuente habilita solo la compilación de WebAssembly: no habilita `eval` de JavaScript ni scripts en línea. Se agrega **solo en la página /buscar/**, con la API de CSP de Astro (`Astro.csp.insertScriptResource`), junto con `'self'`. Al agregar un recurso, Astro deja de incluir `'self'` por defecto; esto lo detectó la prueba de CSP.
- Se usa una interfaz propia, sin la Pagefind UI. La UI inyecta estilos y HTML; la propia arma los resultados con `textContent` y solo conserva las marcas `<mark>` del extracto. Filtros: edición, año, sección y autor, con la búsqueda reflejada en la URL (`/buscar/?q=…&seccion=…`).
- Solo se indexan los artículos (`data-pagefind-body`). Los metadatos ocultos de filtros quedan fuera de los extractos (`data-pagefind-ignore`).

## D-019 · 2026-12-05 · Citas: solo APA 7.ª edición; sin licencia visible · firme

- Pedido del equipo: «No mostrar licencia pero sí mostrar cómo citarlo según APA 7ma ed.». Se omite la MLA que preveían las instrucciones (§7).
- Formato (APA 7 en español): `Apellido, N., y Apellido, N. (Año). Título: Subtítulo. Revista Estudiantil Humanitas, (N), pp–pp. URL`, con el nombre de la revista en cursiva, «y» antes del último autor, rango de páginas con raya corta (–) y DOI en lugar de la URL si existe. El año es el de `fecha_publicacion`.
- El apellido se toma de la última palabra del nombre. Para apellidos compuestos se completa `nombre_cita` en el autor (p. ej. «Poncini-Mantegazza, S. U.»). Los autores con solo nombre de pila (CUSAM) se citan así.
- Botón «Copiar cita», que solo aparece si el navegador permite el portapapeles.
- El campo `licencia` sigue en el esquema, pero no se muestra.

## D-020 · 2026-12-05 · Metadatos, CSP global y servidor de pruebas · firme

- Cada artículo lleva:
  - etiquetas `citation_*` de Google Scholar: título, autores con institución y ORCID, fecha, revista, los dos ISSN, número, páginas, URL del PDF y palabras clave;
  - JSON-LD `ScholarlyArticle`, dentro de `PublicationIssue` y `Periodical`;
  - Open Graph.
- La edición lleva `PublicationIssue`, el inicio `Periodical` y el autor `Person`.
- CSP en `<meta>`: `default-src 'self'`, `img-src 'self' data:`, `connect-src 'self'`, `frame-src 'self'` (para el visor de PDF), `object-src 'none'`, `base-uri 'self'` y `form-action 'self'`, más los hashes de Astro para scripts y estilos. `frame-ancestors` va en `_headers` (fase 4).
- Las pruebas usan `scripts/servidor-local.mjs`: `astro preview` de Astro 7 pasa a segundo plano fuera de una terminal y no sirve para Playwright. El servidor se comporta como el hosting (`index.html` por carpeta y 404 con estado 404) y en la fase 4 va a aplicar `_headers`.

## D-021 · 2026-12-05 · Páginas institucionales como contenido editable · firme

- Las páginas `src/content/paginas/*.md` (sobre la revista, equipo editorial, cómo publicar, convocatoria y contacto) usan URLs `/slug/`. Se editan como cualquier contenido, desde el panel de carga en la fase 3.
- Contenido tomado de «Cómo publicar» (PDF del sitio actual, 2026-12-05) y de la edición 11. El equipo editorial es el de la edición 11, que difiere del listado del sitio actual: confirmar.
- La interfaz usa formas impersonales. En las normas se conservó «otrxs autorxs» como en el original.

## 2026-12-13 · Migración de ediciones 1-11 y autoría
- **Autores con pseudónimo o solo nombre de pila** (frecuente en El Aleph y Laboratorio de Ficción): se publican tal como firman. Es una decisión autoral; no se completan ni se corrigen. Fuente: responsable técnico, 2026-12-13.
- **Entrevistas:** figura como autora la persona entrevistada; quienes entrevistan quedan anotados en `migracion/piezas.csv` (columna `verificar`). Sección nueva `entrevistas`.
- **Períodos de las ediciones:** se toman de la tapa, no de la hoja interior (la hoja de varias ediciones estaba desactualizada). Fechas de publicación dadas por el responsable.
- **Resúmenes:** las ediciones históricas no tienen resumen; `el-atril` ya no lo exige.
- **Validador de PDF:** una coincidencia en bytes crudos se confirma con `qpdf --json` sobre la estructura; si hay JS real, sigue fallando el build.
- **Migración:** `scripts/migrar.mjs` (CSV + PDF). Tests pasados a contenido real (ed. 11); se ajustó el conteo del test de filtros con autorización expresa.

## D-030 · 2026-12-16 · Tipografías más livianas por Lighthouse · firme
- **Decisión:** las fuentes variables Literata y Newsreader pierden el eje de tamaño óptico (se fija en su valor por defecto) y el peso se limita a 300–800, los que usa el diseño. Pesan unos 220 KB en lugar de unos 500 KB.
- **Alternativas:** conservar los archivos y aceptar un rendimiento de 72 a 83 en celular (rechazada: la meta es 90); recortar solo el rango del eje (ahorro de 10 a 25 %, insuficiente); precargar solo el subconjunto latino (Astro no permite filtrar por subconjunto con fuentes locales, y precarga también latin-ext y griego).
- **Motivo:** con red simulada de 4G lenta, las fuentes compiten por el ancho de banda con la portada y el texto, y retrasan el LCP. Sin las fuentes el puntaje es 99.
- **Costo:** los títulos grandes ya no ajustan el trazo según el tamaño. Captura de control: `capturas/2026-12-16-tipografias-reducidas-articulo.png`. Los originales siguen en el historial de Git.
- **Pendiente:** Lighthouse oscila entre 77 y 100 según la corrida contra el servidor local, sin compresión. Se vuelve a medir contra el preview de Cloudflare.

## D-031 · 2026-12-18 · Sveltia CMS fijado en 5.0.6; Dependabot lo ignora salvo seguridad · firme
- **Hallazgo:** al probar la 5.7.5, `scripts/copiar-cms.mjs` falla a propósito porque las URL de fuentes de la CDN cambiaron de versión, y el código nuevo suma pedidos a `unpkg.com` (`@sveltia/ui`, `dist/`, `@shikijs`, esquema) que la CSP del panel bloquearía. En el momento de la prueba ya existía la 5.11.0: el paquete publica casi todos los días.
- **Decisión:** se mantiene la 5.0.6 (verificada: panel sin pedidos a terceros, con SRI). `dependabot.yml` ignora las actualizaciones de versión de `@sveltia/cms`; las de seguridad siguen llegando. Se revisa a mano una vez por trimestre o ante un aviso de seguridad, adaptando el script y corriendo `tests/admin.spec.ts`.
- **También:** Dependabot ignora las versiones mayores de `@types/node` (deben coincidir con `.nvmrc`) y de `typescript`.
