# Estado del proyecto Humanitas

Última actualización: 2026-12-16 (fase 4 en curso)

## Fase actual

**Fase 4 · Seguridad y calidad**: en curso. Equipo editorial vigente confirmado (edición 11). Primer informe en `validacion/2026-12-16.md`.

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
- **Falta de la fase 4:** rendimiento Lighthouse en celular (77 a 100 según la corrida, meta 90), ZAP baseline (sin Docker en la sesión), y el endurecimiento de cuentas en GitHub, que necesita el repositorio real.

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
- Capturas: `capturas/2026-12-05-fase2-*` (inicio, artículo, búsqueda, autores, cómo publicar y obra de La Galería, en celular y escritorio).

## Próximo paso

1. Prueba de carga de punta a punta con una cuenta real (o con «Work with Local Repository» en Chrome) y las capturas de la guía.
2. Fase 4: seguridad y calidad (headers en `_headers`, CI, `gitleaks`, ZAP, Lighthouse, `lychee`, informe de validación).

## Bloqueos

- Ninguno técnico. Esta sesión no tiene acceso a `F:\PROYECTO SANTA CLAUDE`: el repositorio se entrega como zip.

## Preguntas abiertas

- **Repositorio:** falta crear la organización de GitHub y el repositorio; hay que reemplazar `ORGANIZACION/REPOSITORIO` en `public/admin/config.yml`.
- **Revisión de la migración** (`migracion/informe-migracion.txt`): créditos de ilustración de la edición 9, título de Colosía (ed. 10), títulos provisorios de La Galería de la edición 10, Laboratorio de ficción de la edición 7 (¿se publica la consigna?), `nombre_cita` de autores con apellido compuesto.
- **Edición 6 y 7:** ya sin conflicto de períodos (según tapas).
- **Fase 4:** hosting elegido (Cloudflare o Netlify) y quién administra las cuentas.
