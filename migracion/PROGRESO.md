# Progreso de la migración (se actualiza en cada paso)
Hechas (sumario volcado en piezas.csv y ediciones.csv): 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11.
Pendientes: ninguna. Migración de sumarios completa (11 de 11).
Método barato: project_search con la consulta "sumario edición N" y, si no alcanza, project_read de una sola edición.

Datos institucionales vistos en la ed. 7 (verificar y pasar a PROYECTO.md): fecha de fundación 20 de marzo de 2025; domicilio legal Av. 25 de Mayo 1169; sitio actual sites.google.com/view/revistaestudiantilhumanitas/inicio; Instagram @r_humanitas.

Script de migración: scripts/migrar.mjs (ver cabecera). Probado con la edición 11 (ref/humanitas-11.pdf): build OK.
Falta fecha_publicacion de todas las ediciones y periodo de 1-5 y 7: sin eso el script las omite (o usar --fecha-provisoria).
Faltan los PDF 1-10 en carpeta (el Project solo entrega el texto, no el binario). Con ellos: node scripts/migrar.mjs --pdfs ./pdfs
Tests: 6 de 48 fallan porque dependen del contenido de ejemplo (ediciones 001/002 ficticias); se reescriben contra el contenido real al borrar los ejemplos (requiere OK del responsable).
