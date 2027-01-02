# Guía para editores: cómo publicar una edición nueva

Esta guía explica cómo cargar una edición de Humanitas desde el panel web, sin tocar código. Objetivo: menos de 30 minutos, sin contar la preparación de los textos.

> **Estado de la guía (2026-12-16).** El panel está configurado y probado hasta la pantalla de ingreso. Todavía no se probó la carga completa con una cuenta real de GitHub, porque falta el repositorio de la organización. Los pasos 4 a 8 describen cómo está configurado el panel; al hacer la primera carga de prueba hay que revisarlos y agregar las capturas que faltan (marcadas con **[captura pendiente]**).

## Qué hay que tener antes de empezar

- **Cuenta de GitHub** con acceso al repositorio de la revista (la invitación la hace una persona administradora de la organización). La cuenta tiene que tener verificación en dos pasos.
- **PDF completo de la edición**, de hasta 20 MiB. Si pesa más, comprimirlo antes.
- **Portada** en JPG, PNG o WebP, de hasta 2 MiB, y una frase que la describa para quienes no pueden verla.
- **Datos de cada pieza:** título, autor o autores (como firman), sección, páginas de la edición impresa y, si hay, resumen y palabras clave.
- **PDF de cada pieza** (opcional). Si no se carga, la página de la pieza muestra solo sus datos. Los PDF por pieza se cortan del PDF completo con cualquier programa de PDF.
- Los nombres de archivo van en minúsculas, sin espacios ni tildes: `humanitas-12.pdf`, `el-titulo-de-la-pieza.pdf`.

## 1. Crear el token de acceso (una sola vez por persona)

El panel entra con un token personal de GitHub. Un token es como una contraseña: **no se comparte, no se pega en chats ni en documentos**.

1. En GitHub: foto de perfil → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Nombre: `Panel Humanitas`. Vencimiento: el más corto razonable (por ejemplo, 90 días).
3. **Resource owner:** la organización de la revista. **Repository access:** *Only select repositories* y elegir el repositorio de la revista.
4. **Permissions → Repository permissions → Contents:** *Read and write*. Ningún otro permiso.
5. **Generate token** y copiarlo. GitHub lo muestra una sola vez.

Si la organización exige aprobación de tokens, una persona administradora la tiene que aprobar.

## 2. Entrar al panel

1. Abrir la dirección del sitio seguida de `/admin/` (por ejemplo, `https://…/admin/`).
2. Elegir **Sign In Using Access Token** y pegar el token.

![Pantalla de ingreso del panel](capturas/2026-12-13-admin-ingreso.png)

El botón «Sign In with GitHub» no se usa por ahora.

## 3. Cómo está organizado el panel

- **Ediciones:** los datos de cada número (período, fecha, portada, PDF completo, equipo).
- **Artículos y piezas:** cada pieza de una edición.
- **Autores:** una ficha por persona (nombre como firma, afiliación opcional).
- **Páginas institucionales:** sobre la revista, equipo editorial, cómo publicar, convocatoria y contacto.

Cada vez que se guarda, el panel crea una modificación (commit) en el repositorio. Nada de lo que está en estado **Borrador** se publica.

## 4. Crear la edición **[captura pendiente]**

1. **Ediciones → Nueva edición.**
2. Completar:
   - **Número:** es también el nombre de la carpeta. No se cambia después de publicar.
   - **Año** y **Período impreso en la tapa** (por ejemplo, *Febrero - Marzo 2027*). El período se copia de la tapa.
   - **Fecha de publicación.**
   - **Portada** y su **texto alternativo** (por ejemplo, *Fotografía de un faro sobre una costa rocosa*).
   - **PDF completo** (`humanitas-12.pdf`).
   - **Equipo editorial:** un rol por renglón con sus nombres.
   - **Estado:** dejar en **Borrador**.
3. **Guardar.**

## 5. Cargar a los autores **[captura pendiente]**

Antes de cargar una pieza, sus autores tienen que existir.

1. **Autores → Nuevo autor.**
2. **Nombre tal como firma.** Los seudónimos y los nombres de pila se publican exactamente como la persona firma; no se completan ni se corrigen.
3. **Forma para citar (APA):** solo cuando el apellido es compuesto (por ejemplo, *Lingua Dahan, C.*).
4. **Afiliación** (opcional) y **ORCID** (opcional). **El email no se carga nunca.**

Antes de crear un autor, buscarlo en la lista: una misma persona no se carga dos veces.

## 6. Cargar cada pieza **[captura pendiente]**

1. **Artículos y piezas → Nueva pieza.**
2. Completar:
   - **Número de la edición** (la edición tiene que existir).
   - **Título**, **subtítulo** (opcional) y **Nombre para la dirección web** (solo minúsculas, números y guiones; ejemplo: `dos-hombres-mismo-proposito`). Una vez publicada, la dirección no se cambia.
   - **Autores:** se eligen de la lista.
   - **Sección:** Entrevistas, El Atril, El Ágora, La Reseña, El Aleph, Laboratorio de Ficción o La Galería. En las entrevistas figura como autora la persona entrevistada.
   - **Páginas** de la edición impresa (primera y última).
   - **PDF de la pieza** (opcional), **resumen** y **palabras clave** (opcionales).
   - **Foto de portada del artículo** y su descripción: recomendadas en todas las secciones de texto. Es la que aparece detrás del título en «Artículos recientes» del inicio.
   - **La Galería:** son obligatorias la **imagen** y su **texto alternativo**.
   - **Estado:** **Borrador** mientras se carga.
3. **Guardar.** Repetir con cada pieza.

## 7. Revisar y publicar

1. Revisar que cada pieza tenga bien el título, los autores, la sección y las páginas.
2. Cambiar el **Estado** de la edición y de cada pieza a **Publicado**.
3. Guardar. El sitio se actualiza cuando termina la publicación automática.

> **Pendiente (fases 4 y 5):** la publicación automática y la vista previa se configuran al elegir el hosting. Hasta entonces, la verificación de los datos se corre con `npm run build` (ver el README del repositorio).

## 8. Si algo falla

| Qué se ve | Qué significa | Qué hacer |
|---|---|---|
| No deja entrar con el token | Venció, no tiene permiso *Contents: Read and write* o la organización no lo aprobó | Crear otro token (paso 1) o pedir la aprobación |
| Una pieza no aparece en el sitio | Está en **Borrador**, o su edición lo está | Pasar ambas a **Publicado** |
| El sitio no se actualiza tras publicar | La verificación automática encontró un dato inválido | Pedir a la persona responsable técnica que lea el mensaje del error: indica el archivo y el campo |
| «El campo … tiene que ser…» | Falta un dato o tiene un formato inválido | Corregir el campo que nombra el mensaje |
| Un PDF no sube | Pesa más de 20 MiB o no es un PDF | Comprimirlo; verificar la extensión |

## 9. Reglas que conviene recordar

- Una dirección publicada no se cambia. Si hace falta, se avisa a la persona responsable técnica para agregar una redirección.
- No se cargan emails de autores.
- Solo se suben PDF, JPG, PNG o WebP. Nada de SVG ni de archivos con macros.
- El token es personal e intransferible. Si se pierde o se comparte por error, se **revoca** en GitHub (Settings → Developer settings) y se crea otro.

## Carga alternativa desde la computadora (para quien sabe usar terminal)

`npm run nueva-edicion` crea la carpeta de la edición en estado borrador a partir de una plantilla. Es opcional: el panel hace lo mismo.
