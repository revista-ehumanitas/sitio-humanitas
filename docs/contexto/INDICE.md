# Índice del material de contexto

Qué es cada archivo de `docs/contexto/` y qué datos clave contiene. Al agregar un archivo, se suma una fila.

| Archivo | Qué es | Datos clave | Indexado |
|---------|--------|-------------|----------|
| `PROYECTO.md` | Datos de la revista (sección 3 de las instrucciones) | Institución, ISSN, periodicidad, secciones, colores, canales y reglas de privacidad | 2026-12-04 |
| `INDICE.md` | Este índice | — | 2026-12-04 |
| `logo-humanitas.jpg` | Logo de la revista, JPEG de 150 × 150 px | Monograma «RH» en bordó `#A82028` sobre crema `#F8F8E8`. Resolución insuficiente para el sitio | 2026-12-04 |
| `Revista Estudiantil Humanitas 11_compressed.pdf` (en el proyecto de Claude; hay que copiarlo a esta carpeta, fuera del repositorio si es público) | Edición 11 completa, dic. 2026 - ene. 2027, 80 págs. A4, Scribus 1.6.1, sin JavaScript | Tipografías Liberation Serif y DejaVu; bordó `#AE1120` sobre crema `#FFFCE5`; ISSN 3125-2877 / 3125-3113; secciones El Atril, El Ágora, La Reseña, El Aleph, Laboratorio de Ficción y La Galería; cornisa «#N REVISTA ESTUDIANTIL HUMANITAS - SECCIÓN»; sumario con rango de páginas por pieza; artículos con resumen y abstract, palabras clave y keywords, afiliación y, a veces, ORCID; equipo editorial; contacto | 2026-12-04 |
| `ref/como-publicar.pdf` (fuera del repositorio; copia en el proyecto de Claude como adjunto) | «Cómo publicar», PDF de 9 páginas impreso desde el sitio actual (Google Sites) | Requisitos generales (Word/.odt, APA 7, abstract de 200 a 250 palabras para El Atril y El Ágora y de 50 a 100 para El Aleph); extensión por sección; pautas de La Galería (consentimiento, sin IA sin intervención, ficha técnica); equipo editorial del sitio actual. Volcado en `src/content/paginas/como-publicar.md` | 2026-12-05 |

## Material que todavía falta

- Logo en alta resolución: no existe (confirmado). Para más adelante, se puede vectorizar el monograma.
- Texto de la convocatoria vigente con su fecha de cierre: el post de Instagram (instagram.com/p/DgalOkeJQkH) no se puede leer de forma automática; falta el texto o una captura.
- PDFs de las ediciones 1 a 10 y, si existe, una planilla con sus metadatos (título, autores, sección, páginas). Si no hay planilla, se arma a partir del sumario de cada PDF.
