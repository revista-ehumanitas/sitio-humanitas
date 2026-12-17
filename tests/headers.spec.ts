import { test, expect } from '@playwright/test';

// Sección 9: headers de seguridad en todas las respuestas. En el servidor local salen de
// public/_headers (como en Cloudflare). Contra el preview real se corre con
// BASE_URL=https://... npx playwright test tests/headers.spec.ts
const RUTAS = ['/', '/ediciones/', '/ediciones/11/', '/buscar/', '/ruta-que-no-existe/'];

for (const ruta of RUTAS) {
  test(`headers de seguridad en ${ruta}`, async ({ request }) => {
    const r = await request.get(ruta);
    const h = r.headers();
    expect(h['strict-transport-security']).toMatch(/max-age=\d{7,}/);
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(h['permissions-policy']).toContain('camera=()');
    expect(h['permissions-policy']).toContain('geolocation=()');
    expect(h['content-security-policy']).toContain("frame-ancestors 'self'");
    expect(h['cross-origin-opener-policy']).toBe('same-origin');
    expect(h['cache-control']).toBe('public, max-age=0, must-revalidate');
  });
}

test('el panel no se puede incrustar ni indexar', async ({ request }) => {
  const h = (await request.get('/admin/')).headers();
  expect(h['content-security-policy']).toBe("frame-ancestors 'none'");
  expect(h['x-robots-tag']).toContain('noindex');
  expect(h['cache-control']).toBe('no-store');
});

test('la CSP de las páginas no permite scripts ni estilos en línea sin hash', async ({ page }) => {
  await page.goto('/');
  const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content');
  expect(csp).toBeTruthy();
  const script = csp!.match(/script-src[^;]*/)?.[0] ?? '';
  expect(script).not.toContain("'unsafe-inline'");
  expect(script).not.toContain("'unsafe-eval'");
  expect(csp).not.toMatch(/default-src[^;]*\*/);
});

test('los archivos con hash de /_astro/ se guardan un año', async ({ request }) => {
  const html = await (await request.get('/')).text();
  const css = html.match(/\/_astro\/[^"']+\.css/)?.[0];
  expect(css).toBeTruthy();
  expect((await request.get(css!)).headers()['cache-control']).toBe('public, max-age=31536000, immutable');
});
