# Estado del proyecto Humanitas

Última actualización: 2027-01-02

## Fase actual

**Fase 5 · Publicación y traspaso**: arrancando, con el OK del responsable técnico (2026-12-20). Los puntos abiertos de la fase 4 se desestiman por ahora y se revisan al final (ver `validacion/2026-12-19.md`). Hosting y dominio decididos en D-032.

## Hecho

- 2026-12-04, fase 0: relevamiento (D-001 a D-012).
- 2026-12-04, fase 1: base en Astro 7, esquemas, validador, tipografías y dos direcciones visuales (D-013 a D-016).
- 2026-12-05, fase 2. El responsable técnico eligió la **dirección B** (D-017), mandó las normas para autores y pidió no mostrar licencia y citar en APA 7 (D-019). Se hizo:
  - **Páginas:**
    - Inicio: última edición con sumario, búsqueda visible, artículos recientes, convocatoria y ediciones anteriores.
    - Ediciones, por año.
    - Edición: editorial, sumario, PDF y equipo.
    - Artículo: metadatos, resumen y abstract, palabras clave enlazadas, notas, visor y descarga del PDF, «Cómo citar» con copia, anterior y siguiente, y artículos relacionados.
  - **Índices:** autores (por apellido, con página propia), secciones (con página propia) y palabras clave (con página propia).
  - **Búsqueda:** Pagefind con filtros por edición, año, sección y autor (D-018).
  - **Institucionales**, editables en Markdown (D-021): Sobre la revista, Equipo editorial, Cómo publicar, Convocatoria y Contacto.
  - **Metadatos y archivos de servicio:** `citation_*`, JSON-LD y Open Graph (D-020); RSS en `/rss.xml`, sitemap y `robots.txt`; 404 con enlaces útiles.
  - **Pruebas automáticas** en el repositorio (`tests/`, `@playwright/test` + `@axe-core/playwright`), en celular y escritorio.

- 2026-12-13 a 2026-12-16, fase 3:
  - **Migración:** las 11 ediciones están en el sitio (169 piezas, 104 autores). Los sumarios se volcaron en `migracion/*.csv` y `scripts/migrar.mjs` corta los PDF y genera los `.md`. Períodos tomados de las tapas, fechas de publicación dadas por el responsable técnico. Notas por revisar en `migracion/informe-migracion.txt`.
  - **Comando** `npm run nueva-edicion` (edición en borrador desde plantilla).
  - **Panel `/admin`:** Sveltia CMS 5.0.6 fijada y autoalojada, sin pedidos a terceros, con CSP propia y `noindex`. Ingreso con token personal de GitHub.
  - Carpetas de edición sin ceros (`1`…`12`); artículos con campo `edicion` verificado contra la carpeta.
  - Convocatoria vigente hasta el 31 de enero de 2027; equipo editorial = el de la edición 11.
  - `docs/GUIA-EDITORES.md` escrita (faltan capturas de las pantallas internas del panel).
  - Decisiones: autores con seudónimo o nombre de pila se publican como firman; entrevistas con la persona entrevistada como autora; períodos según tapas.

- 2026-12-16, fase 4 (hasta ahora): `public/_headers` con test; CI y Dependabot en `.github/`; `SECURITY.md`; tipografías más livianas (D-030). `gitleaks` limpio, `npm audit` sin altas, lychee sin enlaces rotos, 66 de 66 pruebas.
- 2026-12-16 a 2026-12-19, cierre de la fase 4: repositorio en GitHub, regla de `main`, Dependabot, escaneo de secretos y reporte privado activos; CI con `calidad`, `secretos` y `zap` en verde; SRI del script del panel; criterio de ZAP con justificaciones acotadas; D-030 y D-031; pull requests de Dependabot resueltas.

## Evidencia (2026-12-16)

- `npm run build`: validación sin problemas, `astro check` con 0 errores, Pagefind indexó 169 piezas.
- `npm test`: **52 de 52 pruebas pasan** (escritorio y celular), incluidas 4 del panel `/admin` (arranque sin errores de consola ni CSP, `noindex`, configuración sin secretos).
- Validador de PDF: confirma con `qpdf` sobre la estructura real; un PDF con JavaScript sigue rechazado.
- `npm audit`: 5 vulnerabilidades moderadas en una dependencia de `svgo` (la usa también Astro); ninguna alta ni crítica.
- Captura: `capturas/2026-12-13-admin-ingreso.png`.

## Evidencia previa (2026-12-05)

- `npm run build`: validación sin problemas; `astro check` con 0 errores; 40 páginas; Pagefind indexó 10 artículos con 4 filtros.
- `npm test`: **48 de 48 pruebas pasan**, 24 en escritorio de 1366 px y 24 en celular (Pixel 7):
  - inicio → edición → artículo → descarga del PDF;
  - PDF servidos como `application/pdf`;
  - artículo a 3 clics o menos;
  - cita APA exacta y copia al portapapeles;
  - `citation_*` y JSON-LD;
  - ausencia de licencia;
  - búsqueda por texto, desde el inicio, con filtros y sin resultados;
  - 404 con estado 404;
  - teclado («Ir al contenido»);
  - índices; RSS, sitemap y robots;
  - **axe WCAG 2.2 AA sin violaciones serias ni críticas en 11 páginas**.
  - Todas las pruebas fallan si hay errores de consola o violaciones de CSP. Así se detectó y corrigió un bloqueo de CSP en la búsqueda.
- `npm audit`: 0 vulnerabilidades.
- Capturas de la fase: en el historial de Git (D-043).

## Próximo paso

1. Crear la cuenta de Cloudflare (plan gratuito) con un email compartido de la revista y 2FA.
2. Elegir el nombre del dominio y comprarlo; poner el DNS en Cloudflare.
3. Conectar el deploy desde GitHub Actions y publicar a un preview; medir Lighthouse y correr headers y ZAP sobre él.
4. Producción, `README.md` y runbook «Cómo publicar una edición».

## Bloqueos

- Ninguno técnico. Esta sesión no tiene acceso a `F:\PROYECTO SANTA CLAUDE`: el repositorio se entrega como zip.

## Preguntas abiertas

- **Dominio:** nombre elegido y si se compra en Cloudflare (.com) o en NIC Argentina (.com.ar, requiere CUIT o CUIL y clave fiscal).
- **Email compartido** de la revista para la cuenta de Cloudflare y el contacto del dominio.
- **Pendientes de la fase 4** (desestimados por ahora): Lighthouse sobre el preview, headers y ZAP sobre el preview, confirmar 2FA y permisos de la organización, probar el panel de punta a punta, capturas de `GUIA-EDITORES.md`.
- **Revisión de la migración** (`migracion/informe-migracion.txt`): créditos de ilustración de la edición 9, título de Colosía (ed. 10), títulos provisorios de La Galería (ed. 10), consigna de Laboratorio de Ficción (ed. 7), `nombre_cita` de apellidos compuestos.
- **Requisito del build:** `qpdf` instalado (en el CI se instala solo). Pasar al `README.md`.

## Mejoras después del informe de QA (2027-01-01)

- Hecho: buscador sin resultados repetidos y con aviso de más de 50 resultados; PDF de la edición 3 recortados con el desfase correcto (`migracion/desfases.csv` admite `desde_pagina`); La Galería muestra todas las páginas de cada obra (`imagenes_extra`); `nombre_cita` cargado para todos los apellidos compuestos confirmados por Lucas.
- Pendiente del informe: indexar el texto de los PDF en Pagefind (QA 3), resúmenes y palabras clave (QA 6), detalles de celular, poemas como imagen, PDF sin título y HTTPS (QA 7). El punto 1 (dominio) se resuelve con el dominio definitivo.
- **Anotado para más adelante (no hacer todavía):** recortar La Galería obra por obra, porque hoy cada obra muestra la página completa y varias comparten página (p. ej. Angie y Pichincha, ed. 3). Lucas va a pasar PDF de mejor calidad: la parte gráfica se ve borrosa. Conviene hacerlo junto: volver a migrar con los PDF nuevos y recortar cada obra.
- Hecho después (2027-01-01): texto de los PDF en el buscador; resúmenes de la edición 11; desbordes en celular; transcripción de los tres poemas de la edición 4; título e idioma en los PDF; color por sección (D-034); página 404 propia; página de cookies (D-035).
- Sigue pendiente del informe de QA: redirección a HTTPS y `noindex` (con el dominio definitivo) y etiquetas de estructura en los PDF (al exportarlos).
- Hecho (2027-01-01): sitio siempre oscuro y nuevo estilo de cabecera y portadas (D-037); «Cómo publicar», «Sobre la revista» y convocatoria reescritas (D-038).
- Hecho (2027-01-01): PDF de mejor calidad en todo el sitio y La Galería separada por obra (D-039).
- Hecho (2027-01-01): lema, descripciones de portadas, políticas editoriales y licencia (D-040, D-041). Pendientes para postular: `docs/INDEXACION.md`.
- Para el equipo: corregir en el PDF de la convocatoria la norma de IA en imágenes y la extensión del resumen en el esquema de El Atril.

## Publicado el 2027-01-01 (pull request #25)

- Todo lo anterior está en https://humanitas.revista-humanitas-unsam.workers.dev/. Headers y ZAP en verde sobre el sitio publicado.
- Lighthouse en celular: accesibilidad y buenas prácticas 100; rendimiento 97 a 100, salvo `/ediciones/` (87, objetivo 90: aligerar las portadas). SEO 69 por el `noindex` provisorio.
- Claude puede subir cambios al repositorio desde 2027-01-01 (aplicación de GitHub instalada en la organización).
- **Próximo paso:** dominio `.com.ar`. Después: README, guía de publicación, prueba del panel con una persona del equipo y cierre de `docs/INDEXACION.md`.


## Publicado el 2027-01-02 (pull request #26)

- ajustes de normas, equipo con fotos, artículos recientes con portada (D-042), cabecera con foto, retratos de autores, texto justificado y limpieza de archivos (D-043), y La Galería en cuadrícula con visor (D-044). 122 pruebas en verde.
- Headers y ZAP en verde sobre el sitio publicado. Lighthouse en celular: accesibilidad y buenas prácticas 100; rendimiento 96 a 99, salvo `/ediciones/` (88) y los artículos (86; antes 99, por la foto de cabecera). SEO 69 por el `noindex` provisorio.
- **En revisión:** foto de cabecera más liviana en celular. Medir de nuevo al publicarla.
