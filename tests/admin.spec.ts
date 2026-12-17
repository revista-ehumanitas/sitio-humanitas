import { test, expect } from './ayudas';

// El panel consulta el estado público de GitHub; en las pruebas se responde localmente para no depender de la red.
const estadoGithub = async (page) =>
  page.route('https://www.githubstatus.com/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: { indicator: 'none', description: 'All Systems Operational' } }) }));

test('el panel de carga arranca sin errores de consola ni violaciones de CSP', async ({ page }) => {
  await estadoGithub(page);
  await page.goto('/admin/');
  // Pantalla de ingreso con GitHub (la sesión no está iniciada).
  await expect(page.getByRole('button', { name: /GitHub/i }).first()).toBeVisible({ timeout: 15000 });
});

test('el panel no se indexa y la configuración es accesible', async ({ page, request }) => {
  await estadoGithub(page);
  await page.goto('/admin/');
  const robots = await page.locator('meta[name="robots"]').evaluateAll((m) => m.map((x) => x.getAttribute('content') ?? ''));
  expect(robots.some((c) => /noindex/.test(c))).toBe(true);
  const cfg = await request.get('/admin/config.yml');
  expect(cfg.status()).toBe(200);
  const txt = await cfg.text();
  for (const col of ['name: ediciones', 'name: articulos', 'name: autores', 'name: paginas']) expect(txt).toContain(col);
  expect(txt).not.toMatch(/token|password|secret/i);
});

test('el script del panel se carga con integridad (SRI) que coincide con el archivo', async ({ request }) => {
  const html = await (await request.get('/admin/')).text();
  const huella = html.match(/<script src="\/admin\/cms\/sveltia-cms\.js" integrity="(sha384-[^"]+)"/)?.[1];
  expect(huella, 'el <script> del panel debe llevar integrity').toBeTruthy();
  const js = Buffer.from(await (await request.get('/admin/cms/sveltia-cms.js')).body());
  const { createHash } = await import('node:crypto');
  expect(huella).toBe('sha384-' + createHash('sha384').update(js).digest('base64'));
});
