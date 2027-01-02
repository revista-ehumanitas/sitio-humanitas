import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './ayudas';
import { SECCION_IDS } from '../src/config/secciones';

test('cada sección tiene un color propio y distinto', async ({ page }) => {
  await page.goto('/secciones/');
  const colores = await page.locator('.secciones li').evaluateAll((l) => l.map((e) => getComputedStyle(e.querySelector('.pestana')!).backgroundColor));
  expect(colores).toHaveLength(SECCION_IDS.length);
  expect(colores).not.toContain('rgba(0, 0, 0, 0)');
  expect(new Set(colores).size).toBe(SECCION_IDS.length);
});

test('el color de la sección llega al sumario, al artículo y a la búsqueda', async ({ page }) => {
  await page.goto('/ediciones/11/');
  await expect(page.locator('#sec-laboratorio-de-ficcion')).toHaveCSS('color', 'rgb(220, 151, 220)');
  await page.goto('/ediciones/4/todavia/');
  await expect(page.locator('.pestana')).toHaveCSS('background-color', 'rgb(52, 145, 166)');
  await page.goto('/buscar/?q=biocosmismo');
  await expect(page.locator('#resultados .seccion-marca').first()).toHaveCSS('color', 'rgb(245, 140, 146)');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`secciones, 404 y cookies accesibles con el dispositivo en modo ${colorScheme}`, async ({ page }) => {
    test.slow();
    await page.emulateMedia({ colorScheme });
    const rutas = ['/secciones/', '/cookies/', '/sobre-la-revista/', '/politicas-editoriales/', '/equipo-editorial/', '/', '/como-publicar/', '/convocatoria/', '/no-existe/', '/ediciones/10/', '/buscar/?q=universidad', ...SECCION_IDS.map((id) => `/secciones/${id}/`)];
    for (const id of SECCION_IDS) {
      await page.goto(`/secciones/${id}/`);
      rutas.push((await page.locator('.lista-articulos a, .obras a').first().getAttribute('href'))!);
    }
    for (const ruta of rutas) {
      await page.goto(ruta);
      if (ruta.startsWith('/buscar')) await expect(page.locator('#resultados li').first()).toBeVisible();
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const graves = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`), ruta).toEqual([]);
    }
  });
}

test('el sitio no guarda nada en el navegador, como dice la página de cookies', async ({ page, context }) => {
  for (const ruta of ['/', '/ediciones/11/', '/ediciones/11/dos-dias-una-noche/', '/buscar/?q=universidad', '/cookies/']) {
    await page.goto(ruta);
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length), ruta).toBe(0);
  }
  expect(await context.cookies()).toEqual([]);
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Uso de cookies' })).toBeVisible();
});

test('los poemas publicados como imagen tienen su texto en la página', async ({ page }) => {
  for (const [slug, verso] of [['cuando-las-mandarinas-caigan', 'Las hormigas se comerán los gajos'], ['quietud', 'Pienso en las nubes'], ['todavia', 'las marcas parejas']]) {
    await page.goto(`/ediciones/4/${slug}/`);
    await expect(page.locator('.prosa')).toContainText(verso);
  }
});

test('los PDF llevan título e idioma', async ({ page }) => {
  await page.goto('/');
  const t = (await (await page.request.get('/ediciones/11/dos-dias-una-noche.pdf')).body()).toString('latin1');
  expect(t).toMatch(/\/Title/);
  expect(t).toMatch(/\/DisplayDocTitle true/);
});

test('el fondo es oscuro aunque el dispositivo esté en modo claro', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(12, 12, 13)');
  }
});

test('contraste AA del texto sobre el tono más claro del degradé', async ({ page }) => {
  // axe no mide el texto sobre degradés: se calcula contra su extremo más claro.
  await page.goto('/secciones/');
  const malos = await page.evaluate(() => {
    const lum = (hex: string) => {
      const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const raiz = getComputedStyle(document.documentElement);
    const fondo = raiz.getPropertyValue('--fondo-fin').trim();
    const tonos = ['--texto', '--texto-suave', '--bordo'].map((v) => raiz.getPropertyValue(v).trim());
    for (const e of document.querySelectorAll('[data-seccion]')) tonos.push(getComputedStyle(e).getPropertyValue('--sec-oscuro').trim());
    return tonos.filter((t) => (lum(t) + 0.05) / (lum(fondo) + 0.05) < 4.5);
  });
  expect(malos).toEqual([]);
});

test('los enlaces internos de Cómo publicar llevan a un título que existe', async ({ page }) => {
  await page.goto('/como-publicar/');
  const rotos = await page.locator('main a[href^="#"]').evaluateAll((l) => l.map((a) => decodeURIComponent(a.getAttribute('href')!.slice(1))).filter((id) => !document.getElementById(id)));
  expect(rotos).toEqual([]);
  await expect(page.locator('.menu-destacado')).toHaveText('Cómo publicar');
});

test('La Galería muestra una imagen por obra, agrupadas por edición', async ({ page }) => {
  await page.goto('/secciones/la-galeria/');
  const obras = await page.locator('.obras li').count();
  expect(obras).toBeGreaterThan(40);
  await expect(page.locator('.obras img')).toHaveCount(obras);
  await expect(page.locator('main h2').first()).toHaveText('Edición 11');
});

test('todas las imágenes tienen un texto descriptivo', async ({ page }) => {
  for (const ruta of ['/', '/equipo-editorial/', '/ediciones/', '/secciones/la-galeria/', '/ediciones/4/tangible/', '/ediciones/11/']) {
    await page.goto(ruta);
    // El logo de la cabecera va sin texto a propósito: el enlace que lo contiene ya nombra a la revista.
    const pobres = await page.locator('main img').evaluateAll((l) => l.filter((i) => (i.getAttribute('alt') ?? '').length < 25).map((i) => i.getAttribute('src')));
    expect(pobres, ruta).toEqual([]);
  }
});

test('lema, políticas editoriales y licencia', async ({ page }) => {
  await page.goto('/ediciones/11/dos-dias-una-noche/');
  await expect(page.locator('.cabezal-lema')).toHaveText('¡Leé, debatí, difundí!');
  await expect(page.locator('a[rel~="license"]')).toHaveAttribute('href', /creativecommons\.org\/licenses\/by\/4\.0/);
  await page.getByRole('contentinfo').getByRole('link', { name: 'Políticas editoriales' }).click();
  for (const t of ['acceso abierto diamante', 'autofinanciada', 'no aplica cargos ni tarifas', 'dos integrantes del equipo de editores']) await expect(page.locator('main')).toContainText(t);
});

test('artículos recientes con foto detrás del título, uno por sección', async ({ page }) => {
  await page.goto('/');
  const t = page.locator('.tarjetas li');
  expect(await t.count()).toBeGreaterThan(3);
  await expect(page.locator('.tarjetas img')).toHaveCount(await t.count());
  const secs = await t.evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.seccion));
  expect(new Set(secs).size).toBe(secs.length);
});

test('normas y equipo según las indicaciones del 2027-01-02', async ({ page }) => {
  await page.goto('/como-publicar/');
  const main = page.locator('main');
  await expect(main).not.toContainText(/carilla|UNSAM/);
  await expect(main.getByRole('heading', { name: /^La Reseña/ })).toBeVisible();
  await expect(main.getByRole('row', { name: /Una reseña/ })).toContainText('La Reseña');
  await expect(main).toContainText('máximo de seis');
  await page.goto('/equipo-editorial/');
  await expect(page.locator('.equipo li')).toHaveCount(15);
  await expect(main).not.toContainText(/Casablanca|Composición según/);
  for (const n of ['LinkedIn', 'Linktree', 'Instagram']) await expect(page.getByRole('contentinfo').getByRole('link', { name: n })).toBeVisible();
});

test('La foto de portada va detrás del título y el perfil muestra el retrato', async ({ page }) => {
  await page.goto('/ediciones/10/');
  await page.getByRole('link', { name: /Entre la furia y la vulnerabilidad/ }).first().click();
  await expect(page.locator('.foto-cabeza img')).toHaveAttribute('alt', /recital/);
  await page.goto('/autores/maite-sebastiani/');
  await expect(page.getByRole('img', { name: 'Retrato ilustrado de Maite Sebastiani.' })).toBeVisible();
  await expect(page.locator('figcaption')).toContainText('Micaela De Iacovo');
  await page.goto('/politicas-editoriales/');
  await expect(page.locator('.prosa p').first()).toHaveCSS('text-align', 'justify');
});

test('La Galería: cuadrícula con fotos enteras que se amplían al hacer clic', async ({ page }) => {
  await page.goto('/ediciones/4/tangible/');
  const fotos = page.locator('[data-ampliar]');
  await expect(fotos).toHaveCount(8);
  await expect(fotos.first().locator('img')).toHaveCSS('object-fit', 'contain');
  const [a, b] = [await fotos.nth(0).boundingBox(), await fotos.nth(1).boundingBox()];
  expect(Math.abs(a!.y - b!.y)).toBeLessThan(8);
  await fotos.nth(1).click();
  const visor = page.getByRole('dialog', { name: 'Imagen ampliada' });
  await expect(visor).toBeVisible();
  await expect(visor).toContainText('2 de 8');
  // La imagen entra completa en la pantalla
  const img = await visor.locator('img').boundingBox();
  const alto = page.viewportSize()!.height;
  expect(img!.y).toBeGreaterThanOrEqual(0);
  expect(img!.y + img!.height).toBeLessThanOrEqual(alto);
  await page.keyboard.press('ArrowRight');
  await expect(visor).toContainText('3 de 8');
  const axe = await new AxeBuilder({ page }).include('dialog').analyze();
  expect(axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(visor).toBeHidden();
  await expect(fotos.nth(2)).toBeFocused();
});
