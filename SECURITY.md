# Seguridad

## Cómo avisar de un problema

Usar el **reporte privado de GitHub**: https://github.com/revista-ehumanitas/sitio-humanitas/security/advisories/new (pestaña *Security* del repositorio → *Report a vulnerability*). Solo lo ven las personas administradoras. Conviene indicar la dirección de la página, qué se vio y cuándo. No hace falta adjuntar datos personales. Se responde dentro de los 7 días.

## Qué hacer ante un incidente

1. **Cuenta comprometida (GitHub, hosting, dominio o panel):** cambiar la contraseña, revocar los tokens personales (GitHub → Settings → Developer settings) y cerrar las sesiones abiertas. Avisar a las dos personas administradoras.
2. **Contenido indebido publicado:** pasar la pieza o la edición a `borrador` en el panel o revertir el commit en GitHub. El sitio se reconstruye solo.
3. **Token expuesto en un chat, un documento o el repositorio:** revocarlo de inmediato, aunque se haya borrado el mensaje.
4. **Después:** anotar qué pasó y cómo se resolvió en `docs/validacion/`.

## Medidas vigentes

- Sitio estático: sin servidor, base de datos ni formularios.
- Headers de seguridad y CSP estricta (`public/_headers`), verificados por `tests/headers.spec.ts`.
- El Markdown no admite HTML crudo y los PDF se validan antes de cada build.
- Panel `/admin` con CSP propia, `noindex` y versión del CMS fijada.
- CI en GitHub Actions: build, pruebas, `npm audit`, `gitleaks`, enlaces rotos y ZAP baseline. Dependabot activo.
