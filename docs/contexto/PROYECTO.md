# Datos del proyecto Humanitas

Fuente: respuestas del responsable técnico (2026-12-04) y el PDF de la edición 11. Límite: este archivo es público si el repositorio lo es. No se anotan acá contraseñas, tokens ni datos personales (emails particulares, teléfonos).

## Identidad

- Nombre: **Revista Estudiantil Humanitas**.
- Institución: **Universidad Nacional de San Martín (UNSAM), Escuela de Humanidades**.
- ISSN: **3125-2877** (en línea) y **3125-3113** (impresa).
- Fundada el 20/03/2025.
- Idioma de trabajo e interfaz: español. Los artículos traen resumen y palabras clave en español e inglés (Abstract/Keywords).

## Publicación

- Periodicidad: **bimestral**. Hay **11 ediciones** publicadas hasta hoy. La n.º 11 corresponde a **diciembre de 2026 - enero de 2027** (según la tapa) y tiene 80 páginas en el PDF; la n.º 10 fue de octubre-noviembre de 2026.
- Formato: **un PDF maquetado completo por edición**, publicado en digital. También se vende la edición impresa.
- No hay PDF por artículo: se generan dividiendo el PDF completo por rango de páginas, que figura en el sumario de cada edición (ver D-010).

## Secciones (lista cerrada, tomada de la edición 11)

| Sección | Contenido |
|---------|-----------|
| El Atril | Artículos académicos |
| El Ágora | Ensayos y crónicas |
| La Reseña | Reseñas (dentro de El Ágora en el impreso) |
| El Aleph | Narrativa y poesía |
| Laboratorio de Ficción | Ficción de taller |
| La Galería | Obras visuales e imágenes |

## Equipo y carga

- Cargan **2 o 3 personas** con un manejo técnico relativamente avanzado de desarrollo y gestión web.
- La coordinación general y el resto del equipo figuran en cada edición; en el sitio se publican solo nombres y roles.

## Identidad visual

- Logo en `docs/contexto/logo-humanitas.jpg`: monograma «RH» y el texto «Revista Estudiantil Humanitas». El archivo es de 150 × 150 px.
- Colores medidos sobre el logo:
  - **Bordó o rojo:** `#A82028` (color de acento).
  - **Crema:** `#F8F8E8` (fondo).
- Colores medidos en el PDF de la edición 11: bordó **`#AE1120`** y crema **`#FFFCE5`**. Son los que usa el sitio.
- Tipografías del impreso: Liberation Serif para el texto y DejaVu Serif/Sans, maquetado en Scribus 1.6. Títulos en versalitas rojas; la tapa lleva «HUMANITAS» en una serif pesada. Las equivalentes para web están en D-013.
- No hay versión del logo en mayor resolución (confirmado 2026-12-04). Se usa el JPEG de 150 px solo en tamaño chico.

## Dominio, hosting, licencia e indexación

- Hosting y dominio: **se resuelven después**. Pedido textual: «Lo que necesito es que me armes la página, del hosting nos encargamos después». El sitio se construye como salida estática, con `_headers` compatible con Cloudflare y Netlify.
- Licencia: **CC BY 4.0**, visible en el sitio; los autores conservan los derechos (2027-01-01, D-041).
- Lema: «¡Leé, debatí, difundí!». Financiamiento: acceso abierto diamante, autofinanciada, sin cargos. Sí se muestra «Cómo citar» en **APA 7.ª edición** (D-019).
- Indexación: **por el momento no están indexados**. Igual se incluyen desde el inicio los metadatos `citation_*` para Google Scholar y el campo `doi` opcional, porque no cuestan nada.

## Canales públicos de la revista

- Email de contacto: revista.humanitas.unsam@gmail.com
- Instagram: @r_humanitas
- Sitio actual: sites.google.com/view/revistaestudiantilhumanitas/inicio (hay que migrarlo y redirigirlo).
- Linktree: linktr.ee/R_humanitas

## Privacidad: reglas que salen del material

- En el PDF aparecen emails de algunos autores. **No se publican** en el sitio por defecto.
- Los autores del CUSAM (Centro Universitario de la UNSAM en la Unidad Penal 48) figuran solo con su nombre de pila. Se respeta igual en el sitio: no se completan apellidos y no se genera una página de autor con más datos que los impresos.
