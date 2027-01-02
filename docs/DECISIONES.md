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

- Elegida por el responsable técnico entre las dos propuestas de la fase 1 (capturas en el historial de Git).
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
- **Costo:** los títulos grandes ya no ajustan el trazo según el tamaño. Los originales siguen en el historial de Git.
- **Pendiente:** Lighthouse oscila entre 77 y 100 según la corrida contra el servidor local, sin compresión. Se vuelve a medir contra el preview de Cloudflare.

## D-031 · 2026-12-18 · Sveltia CMS fijado en 5.0.6; Dependabot lo ignora salvo seguridad · firme
- **Hallazgo:** al probar la 5.7.5, `scripts/copiar-cms.mjs` falla a propósito porque las URL de fuentes de la CDN cambiaron de versión, y el código nuevo suma pedidos a `unpkg.com` (`@sveltia/ui`, `dist/`, `@shikijs`, esquema) que la CSP del panel bloquearía. En el momento de la prueba ya existía la 5.11.0: el paquete publica casi todos los días.
- **Decisión:** se mantiene la 5.0.6 (verificada: panel sin pedidos a terceros, con SRI). `dependabot.yml` ignora las actualizaciones de versión de `@sveltia/cms`; las de seguridad siguen llegando. Se revisa a mano una vez por trimestre o ante un aviso de seguridad, adaptando el script y corriendo `tests/admin.spec.ts`.
- **También:** Dependabot ignora las versiones mayores de `@types/node` (deben coincidir con `.nvmrc`) y de `typescript`.

## D-032 · 2026-12-20 · Hosting en Cloudflare (Workers con assets estáticos); dominio propio a nombre de Lucas Marcelo Canteros; panel con token personal · firme
- **Hosting:** Cloudflare, Workers con assets estáticos, plan gratuito. Límites verificados en la documentación oficial el 2026-12-19: 25 MiB por archivo y 20 000 archivos por versión; las solicitudes a assets estáticos son gratuitas e ilimitadas. El sitio construido tiene 963 archivos y ningún PDF pasa de 15 MiB. Alternativa: Netlify (también sirve `_headers`); se descarta por no aportar nada que Cloudflare no dé y por separar hosting y DNS.
- **Cómo se publica:** el deploy sale de GitHub Actions, después de que `calidad`, `secretos` y `zap` pasan, con una credencial de Cloudflare guardada como secreto del repositorio. Así «un check en rojo bloquea el deploy» y no depende de que el build de Cloudflare tenga `qpdf`, que el validador necesita.
- **Dominio:** propio, no subdominio de la UNSAM, bajo `.com.ar` (NIC Argentina, 2026-12-24). Titular deseado: **Revista Estudiantil Humanitas** (2026-12-24, reemplaza a Lucas Marcelo Canteros). NIC Argentina pide que el titular tenga CUIT o CUIL; si la revista no tiene CUIT propio, el titular legal del trámite tiene que ser una persona con CUIL (el responsable técnico tiene CUIL y clave fiscal) hasta que la revista o una institución con CUIT pueda serlo. A confirmar en el trámite.
- **Riesgo registrado:** la sección 9 pide que dominio, hosting y GitHub estén a nombre de la revista o la institución y no de una persona, para sobrevivir a los cambios de equipo. Mitigación: usar el email compartido de la revista como contacto del dominio y de la cuenta de Cloudflare, 2FA, al menos un segundo administrador y dejar escrito en `docs/` cómo transferir la titularidad. Se revisa al cerrar el proyecto.
- **Panel:** alcanza con el token personal de GitHub (sin autenticador OAuth propio).
- **Puntos abiertos de la fase 4:** el responsable técnico los desestima por ahora; se revisan todos al finalizar el proyecto.

## D-033 · 2026-12-27 · Overrides de `domutils` y `css-what` por alertas de `npm audit` · firme
- **Hallazgo:** el 2026-12-27 `npm audit` pasó a marcar 2 vulnerabilidades **altas** en `domutils` (≤ 4.0.2) además de las moderadas de `css-what`. Llegan por `svgo` → `css-select`, dependencia de `astro` y `@sveltia/cms`. El CI quedó en rojo en `calidad` y el deploy no se ejecutó, como corresponde. El arreglo que propone npm (`npm audit fix --force`) instalaría `@sveltia/cms@0.220.0` y `astro@5.15.9`, versiones muy anteriores: se descarta.
- **Decisión:** en `package.json`, `overrides`: `domutils` 4.1.2 y `css-what` 8.1.0, que son las versiones corregidas. Resultado: `npm audit` sin vulnerabilidades, build sin errores, 70 de 70 pruebas, y una prueba de `svgo` con selectores CSS que sigue funcionando.
- **Alcance:** esos paquetes se usan solo al construir (optimización de SVG) y el sitio no procesa SVG de terceros; el riesgo real era bajo, pero el criterio de la sección 10 se cumple corrigiendo y no justificando.
- **Revisar:** quitar los `overrides` cuando `svgo` o `css-select` pidan por sí solos versiones corregidas.

## D-034 · 2027-01-01 · Color propio por sección, tomado del impreso · firme

- **Decisión:** cada sección usa su color en todo el sitio (sumarios, listas, resultados de búsqueda, página de sección y ficha del artículo). Entrevistas #0E643A, El Atril #AE1120, El Ágora #CD5225, La Reseña #8A4821, El Aleph #3491A6, Laboratorio de Ficción #751F75, La Galería #5D6264. Se suma la pestaña con ícono que abre cada pieza en el impreso.
- **Fuente:** sumarios de las ediciones 5 a 11. Donde el impreso varía se eligió un valor legible: La Reseña, el de la edición 11; La Galería, el de las ediciones 5 y 6 (desde la 7 es un gris más claro, #9D9C9C, que no se lee bien en pantalla).
- **Accesibilidad:** El Ágora y El Aleph se oscurecen cuando son texto, y en modo oscuro todos tienen una versión clara (WCAG AA, con test). El bordó sigue siendo el color de la revista en cabecera, pie y portada.
- **Dónde:** `src/styles/secciones.css` y `src/components/Pestana.astro`. Una sección nueva sin color hace fallar un test.

## D-035 · 2027-01-01 · Página de cookies sin cartel de aceptación · firme

- **Decisión:** página `/cookies/` enlazada en el pie, sin cartel. **Motivo:** el sitio no guarda nada en el navegador de quien lee (hay un test que lo verifica). Si se agrega una herramienta que use cookies, primero hay que actualizar la página.

## D-036 · 2027-01-01 · Título e idioma de los PDF al construir el sitio · firme

- **Decisión:** `scripts/titular-pdf.mjs` los escribe con `qpdf` sobre `dist/`, sin tocar los originales, así vale también para lo cargado desde el panel. Las etiquetas de estructura solo se pueden agregar al exportar desde el programa de maquetado.

## D-037 · 2027-01-01 · Sitio siempre oscuro · firme (pedido de Lucas; reemplaza el modo claro/oscuro automático de D-017)

- **Decisión:** fondo negro con un degradé leve a gris, igual para todas las personas. El rojo del impreso (#AE1120) se usa en superficies; como texto, su versión clara, porque el original no se lee sobre negro. Al imprimir, la página sale en papel blanco.
- **También:** nombre completo en la cabecera, menú de texto simple con «Cómo publicar» como único botón de color y la búsqueda como ícono (referencia: 421.news), botones redondeados, marco con reflejo en la última edición y portadas que se elevan al pasar el mouse (sin movimiento para quien lo desactiva en su dispositivo).

## D-038 · 2027-01-01 · Normas para autores e inteligencia artificial · firme

- **Fuente:** PDF «Convocatoria» entregado por Lucas y sus indicaciones del mismo día.
- **Imágenes generadas por IA:** no se aceptan en ningún caso. Reemplaza la norma anterior, que todavía figura en el PDF («sin intervención humana significativa»).
- **Textos con IA:** se admite como apoyo, con el apartado «Declaración de uso de Inteligencia Artificial» antes de las referencias.
- **Resumen:** 50 a 250 palabras (antes el sitio decía 200 a 250). Confirmado por Lucas (el esquema de El Atril del PDF, con 100 a 150, está desactualizado).
- **Trabajo aceptado sin lugar en la edición:** queda almacenado y editado para las próximas; no hay que reenviarlo.
- **Reseñas:** se envían a El Ágora (Lucas, 2027-01-01). Las seis ya publicadas siguen en «La Reseña», como figuran en los sumarios impresos.

## D-039 · 2027-01-01 · PDF de mejor calidad y La Galería por obra · firme (pedido de Lucas)

- **PDF:** los 11 entregados el 2027-01-01 (130 a 150 ppp; los anteriores, 72). De ahí salen el PDF completo, la portada, el de cada pieza y las obras. Se regenera con `migracion/reemplazar_pdf.py`, que no toca resúmenes ni textos. Ediciones 2 y 8 aligeradas (JPEG 92) para no pasar los 20 MiB.
- **La Galería:** cada imagen se saca del PDF en su resolución original, sin los textos encimados (pasan a epígrafe). Una ficha por obra con título propio; las series sin título siguen juntas. Si dos obras comparten hoja, el PDF de cada una muestra solo su parte. Tabla completa: `migracion/galeria.py`.
- **Direcciones:** las fichas agrupadas que se separaron redirigen a su edición (`public/_redirects`).
- **«Ritualitos» en las ediciones 8 y 9:** eliminadas (D-043). No está en el impreso ni en el sumario: es texto oculto que quedó de la plantilla de la edición 7.

## D-040 · 2027-01-01 · Políticas editoriales · firme (datos de Lucas)

- Acceso abierto diamante, autofinanciada, sin cargos. Evaluación por al menos dos editores **desde enero de 2027** (compromiso nuevo: no se declara para lo anterior). Página `/politicas-editoriales/`.
- El ORCID de la revista no se publica: ORCID solo admite personas. Requisitos de DOAJ y Latindex y qué falta: `docs/INDEXACION.md`.

## D-041 · 2027-01-01 · Licencia CC BY 4.0, visible; los autores conservan los derechos · firme (Lucas; reemplaza lo decidido en D-019 sobre no mostrarla)

- **Motivo:** DOAJ exige mostrarla. Aparece en cada ficha, en los metadatos y en las políticas. No alcanza a imágenes de terceros.
- **Alcance:** todas las ediciones. Lucas confirmó el 2027-01-01 que las autoras y los autores aceptaron CC BY 4.0. Conviene guardar constancia escrita.

## D-042 · 2027-01-02 · Ajustes de normas, equipo y portada · firme (pedido de Lucas)

- **La Reseña** vuelve a ser una sección propia en las normas (reemplaza lo anotado en D-038). Requisitos: los mismos que El Ágora.
- **El Aleph:** sin resumen. **El Atril y El Ágora:** hasta seis autores, temática libre. Sin equivalencias en carillas ni archivo aparte para notas y fotos.
- **Laboratorio de Ficción:** eventual; se informa en el Instagram @laboratoriodeficcion26.
- **Imágenes con IA:** solo si son el objeto del análisis. La declaración obligatoria se refiere al texto.
- **Equipo:** sin Josefina Casablanca; con fotos tomadas del sitio anterior de la revista. Se edita desde el panel («Equipo editorial»). Faltan las fotos de Valentina Cerone, Carolina López y Brenda Bogado.
- **Inicio:** «Artículos recientes» muestra un artículo por sección de la última edición, con su foto (`portada` en la ficha; si falta, la tapa de la edición).

## D-043 · 2027-01-02 · Cabecera con foto, retratos y limpieza · firme (pedido de Lucas)

- **Cabecera de cada artículo u obra:** la foto de portada va detrás del título y el autor, con degradé hacia el fondo. Usa `portada` o, en La Galería, la obra. Las 117 portadas de las ediciones 1 a 10 son la imagen principal de la primera hoja, en su resolución original.
- **Autores:** 17 retratos ilustrados de las ediciones 8 y 9, con crédito a Micaela De Iacovo (así figura en los sumarios). Campos `ilustracion` e `ilustracion_alt`, editables en el panel. Si otra persona dibuja retratos nuevos, hay que sumar un campo de crédito.
- **Texto justificado** en artículos, resúmenes y páginas institucionales, con separación silábica. Quedan a la izquierda títulos, listados, tablas y citas.
- **La Reseña:** autoría individual. Rige para los próximos números; no modifica lo ya publicado.
- **Archivos eliminados** (recuperables del historial de Git): «Ritualitos» de las ediciones 8 y 9, scripts de un solo uso de `migracion/` y capturas de diciembre. El panel publica 5 idiomas en lugar de 35 y las imágenes para redes se publican en versión liviana, sin el original.

## D-044 · 2027-01-02 · Página de obra en La Galería: cuadrícula y visor · firme (pedido de Lucas)

- Las obras se ven enteras en una cuadrícula y se amplían al hacer clic, sin pasar el tamaño de la pantalla. En las series se avanza con botones o flechas. Una obra sola se muestra entera, hasta el 78 % del alto de la pantalla. Componente propio (`src/components/Obras.astro`), sin bibliotecas; sin JavaScript, el clic abre la imagen grande.
- Cada retrato ilustrado lleva el epígrafe «Ilustración del rostro: Micaela De Iacovo.».
