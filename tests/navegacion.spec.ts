import { test, expect } from './ayudas';

test('inicio → edición → artículo → descarga del PDF', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Última edición')).toBeVisible();
  await page.getByRole('link', { name: 'Ver la edición' }).click();
  await expect(page).toHaveURL(/\/ediciones\/11\/$/);
  await expect(page.getByRole('heading', { name: 'Sumario' })).toBeVisible();
  await page.getByRole('link', { name: /Ver lo que ya estaba ahí/ }).click();
  await expect(page).toHaveURL(/\/ediciones\/11\/ver-lo-que-ya-estaba-ahi-efemerides-y-memoria-en-la-escuela\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ver lo que ya estaba ahí: efemérides y memoria en la escuela secundaria');
  const [descarga] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Descargar PDF' }).click()]);
  expect(descarga.suggestedFilename()).toBe('ver-lo-que-ya-estaba-ahi-efemerides-y-memoria-en-la-escuela.pdf');
});

test('los PDF se sirven como application/pdf', async ({ request }) => {
  for (const ruta of ['/ediciones/11/humanitas-11.pdf', '/ediciones/11/ver-lo-que-ya-estaba-ahi-efemerides-y-memoria-en-la-escuela.pdf']) {
    const r = await request.get(ruta);
    expect(r.status(), ruta).toBe(200);
    expect(r.headers()['content-type']).toContain('application/pdf');
    expect((await r.body()).subarray(0, 5).toString()).toBe('%PDF-');
  }
});

test('cualquier artículo está a 3 clics o menos del inicio', async ({ page }) => {
  // Inicio → Ediciones → edición → artículo.
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Ediciones' }).click();
  await page.getByRole('link', { name: /#11/ }).click();
  await page.getByRole('link', { name: /Ver lo que ya estaba ahí/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Ver lo que ya estaba ahí');
});

test('cita APA 7 y metadatos para Google Scholar', async ({ page }) => {
  await page.goto('/ediciones/11/ver-lo-que-ya-estaba-ahi-efemerides-y-memoria-en-la-escuela/');
  await expect(page.locator('#cita-apa')).toHaveText(
    /^López, C\., y Lejtman, N\. \(2026\)\. Ver lo que ya estaba ahí: efemérides y memoria en la escuela secundaria\. Revista Estudiantil Humanitas, \(11\), 28–34\. https?:\/\/\S+\/ediciones\/11\/ver-lo-que-ya-estaba-ahi-efemerides-y-memoria-en-la-escuela\/$/,
  );
  await expect(page.locator('#cita-apa em')).toHaveText('Revista Estudiantil Humanitas');
  await expect(page.locator('meta[name="citation_author"]')).toHaveCount(2);
  await expect(page.locator('meta[name="citation_issn"]').first()).toHaveAttribute('content', '3125-2877');
  await expect(page.locator('meta[name="citation_pdf_url"]')).toHaveAttribute('content', /\.pdf$/);
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld['@type']).toBe('ScholarlyArticle');
  // La licencia se muestra desde 2027-01-01 (D-041; antes, D-019 pedía no mostrarla).
  await expect(page.locator('.derechos')).toContainText('CC BY 4.0');
  expect(ld.license).toContain('creativecommons.org/licenses/by/4.0');
});

test('botón para copiar la cita', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/ediciones/11/ver-lo-que-ya-estaba-ahi-efemerides-y-memoria-en-la-escuela/');
  await page.getByRole('button', { name: 'Copiar cita' }).click();
  await expect(page.getByText('Cita copiada al portapapeles.')).toBeVisible();
  const copiado = await page.evaluate(() => navigator.clipboard.readText());
  expect(copiado).toMatch(/^López, C\., y Lejtman, N\. \(2026\)/);
});

test('página 404 útil', async ({ page }) => {
  const r = await page.goto('/no-existe/');
  expect(r?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Esta página no existe' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Buscar en la revista' })).toBeVisible();
  await expect(page.locator('#ruta')).toHaveText('«/no-existe/»');
  await expect(page.locator('.estante li')).toHaveCount(7);
});

test('navegación con teclado: el primer Tab lleva a «Ir al contenido»', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ir al contenido' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#contenido$/);
});

test('índices de autores, secciones y palabras clave', async ({ page }) => {
  await page.goto('/autores/');
  await page.getByRole('link', { name: 'López, C.' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cinthya López');
  await page.goto('/secciones/el-atril/');
  await expect(page.getByRole('link', { name: /Ver lo que ya estaba ahí/ })).toBeVisible();
  await page.goto('/palabras-clave/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('RSS, sitemap y robots.txt', async ({ request }) => {
  const rss = await request.get('/rss.xml');
  expect(rss.status()).toBe(200);
  expect(await rss.text()).toContain('<title>Ver lo que ya estaba ahí: efemérides y memoria en la escuela secundaria</title>');
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:');
});

test('apellidos compuestos y autores institucionales salen bien en la cita', async ({ page }) => {
  await page.goto('/ediciones/3/hay-que-poner-a-dormir-al-perro/');
  await expect(page.locator('#cita-apa')).toContainText('De Iacovo, M.');
  await expect(page.locator('#cita-apa')).not.toContainText('Iacovo, M. D.');
});

test('una obra de La Galería de varias páginas muestra todas sus imágenes', async ({ page }) => {
  await page.goto('/ediciones/4/tangible/');
  await expect(page.locator('figure.obra')).toHaveCount(8);
  await page.goto('/ediciones/3/sombras/');
  await expect(page.locator('figure.obra')).toHaveCount(1);
});

test('sin palabras clave cargadas no se enlaza la página vacía', async ({ page }) => {
  await page.goto('/');
  const hay = await page.locator('a[href="/palabras-clave/"]').count();
  const conClaves = await page.request.get('/palabras-clave/').then((r) => r.text()).then((t) => /href="\/palabras-clave\/[^"]+\/"/.test(t));
  expect(hay > 0).toBe(conClaves);
});

test('artículo con resumen y palabras clave cargados', async ({ page }) => {
  await page.goto('/ediciones/11/dos-dias-una-noche/');
  await expect(page.getByRole('heading', { name: 'Resumen' })).toBeVisible();
  await expect(page.locator('.claves a').first()).toHaveText('capitalismo');
  await page.goto('/palabras-clave/');
  await expect(page.locator('main a[href^="/palabras-clave/"]').first()).toBeVisible();
});

for (const ancho of [320, 360]) {
  test(`sin desborde horizontal a ${ancho} px`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    for (const ruta of ['/', '/equipo-editorial/', '/contacto/', '/como-publicar/', '/convocatoria/', '/buscar/', '/ediciones/11/', '/ediciones/11/dos-dias-una-noche/']) {
      await page.goto(ruta);
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(sobra, `desborde en ${ruta}`).toBeLessThanOrEqual(0);
    }
  });
}

test('en una hoja compartida cada obra queda en su propia ficha', async ({ page }) => {
  await page.goto('/ediciones/7/boceto-del-24/');
  await expect(page.locator('figure.obra')).toHaveCount(1);
  await expect(page.locator('.autores')).toHaveText(/Morena Escobar/);
  await page.goto('/ediciones/6/17-17/');
  await expect(page.locator('figure.obra')).toHaveCount(1);
  await expect(page.locator('.obra figcaption')).toContainText('Plaza San Martín');
  // No figura en el impreso de las ediciones 8 y 9
  expect((await page.request.get('/ediciones/8/ritualitos/')).status()).toBe(404);
  await page.goto('/ediciones/7/ritualitos/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ritualitos');
});
