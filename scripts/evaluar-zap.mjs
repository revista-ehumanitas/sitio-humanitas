#!/usr/bin/env node
// Aplica el criterio de la sección 10: ZAP baseline sin alertas High o Medium abiertas,
// salvo las justificadas por escrito en docs/validacion/zap-justificadas.json.
// Uso: node scripts/evaluar-zap.mjs zap-out/zap.json
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const [informe] = process.argv.slice(2);
const justificadas = JSON.parse(readFileSync(fileURLToPath(new URL('../docs/validacion/zap-justificadas.json', import.meta.url)), 'utf8'));
const zap = JSON.parse(readFileSync(informe, 'utf8'));
const NIVEL = { 0: 'Informativa', 1: 'Baja', 2: 'Media', 3: 'Alta' };
const alertas = (zap.site ?? []).flatMap((s) => s.alerts ?? []);
let abiertas = 0;
// Una justificación vale solo para las direcciones que declara en «solo_en»: si la misma
// alerta aparece en otra página, sigue abierta.
const ruta = (uri) => { try { return new URL(uri).pathname; } catch { return uri; } };
for (const a of alertas) {
  const nivel = Number(a.riskcode);
  const j = justificadas[a.pluginid];
  const grave = nivel >= 2;
  const fuera = (a.instances ?? []).map((i) => ruta(i.uri)).filter((r) => !j || !j.solo_en.includes(r));
  const justificada = grave && j && fuera.length === 0;
  console.log(`${grave ? (justificada ? 'JUSTIFICADA' : 'ABIERTA') : 'ok'} · ${NIVEL[nivel]} · [${a.pluginid}] ${a.alert} (${a.instances?.length ?? '?'} casos)`);
  if (justificada) console.log(`    Motivo: ${j.motivo}`);
  if (grave && !justificada) { abiertas++; for (const r of new Set(fuera)) console.log(`    Sin justificar en: ${r}`); }
}
if (abiertas > 0) { console.error(`\n${abiertas} alerta(s) Media o Alta sin resolver ni justificar.`); process.exit(1); }
console.log(`\nZAP baseline: ${alertas.length} alertas, ninguna Media o Alta sin justificar.`);
