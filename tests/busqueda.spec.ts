import { test, expect } from './ayudas';

test('buscar por texto', async ({ page }) => {
  await page.goto('/buscar/');
  await page.getByRole('searchbox', { name: 'Texto a buscar' }).fill('biocosmismo');
  await expect(page.locator('#resultados li').first()).toContainText('Más Allá del Humanismo');
  await expect(page).toHaveURL(/q=biocosmismo/);
});

test('buscar desde el inicio', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Buscar en todas las ediciones' }).fill('cartografía');
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page).toHaveURL(/\/buscar\/\?q=carto/);
  await expect(page.locator('#resultados li').first()).toContainText('XI Simposio');
});

test('filtros por sección, edición y autor', async ({ page }) => {
  await page.goto('/buscar/');
  await page.getByLabel('Sección').selectOption('El Atril');
  await expect(page.locator('#resultados li').first()).toBeVisible();
  await page.getByLabel('Edición').selectOption('11');
  await expect(page.locator('#resultados li')).toHaveCount(5);
  await page.getByLabel('Autor').selectOption('Maia Kiszkiewicz');
  await expect(page.locator('#resultados li')).toHaveCount(1);
  await expect(page.getByRole('status')).toHaveText('1 resultado.');
});

test('sin resultados', async ({ page }) => {
  await page.goto('/buscar/?q=qwxzvj');
  await expect(page.getByText('No hay resultados.', { exact: false })).toBeVisible();
});

test('escribir y apretar Enter enseguida no repite resultados', async ({ page }) => {
  // Se retrasa el índice para que la búsqueda automática siga en curso cuando se aprieta Enter.
  await page.route(/pagefind\/(index|fragment)\//, async (route) => {
    await new Promise((r) => setTimeout(r, 400));
    await route.continue();
  });
  await page.goto('/buscar/');
  const caja = page.getByRole('searchbox', { name: 'Texto a buscar' });
  for (let i = 0; i < 3; i++) {
    await caja.fill('');
    await caja.pressSequentially('biocosmismo');
    await caja.press('Enter');
    await expect(page.locator('#estado')).toHaveText('1 resultado.');
    await page.waitForTimeout(1500);
    await expect(page.locator('#resultados li')).toHaveCount(1);
  }
});

test('la búsqueda llega al texto de los PDF y no a las iniciales de la cita', async ({ page }) => {
  await page.goto('/buscar/?q=Svyatogor');
  await expect(page.locator('#resultados li').first()).toContainText('Más Allá del Humanismo');
  await expect(page.locator('#resultados li')).toHaveCount(1);
  // «Pavlovsky» ya no da decenas de coincidencias falsas por la «p.» de «página»
  await page.goto('/buscar/?q=Pavlovsky');
  await expect(page.locator('#estado')).toHaveText(/^\d+ resultados?\.$/);
  expect(await page.locator('#resultados li').count()).toBeLessThan(10);
});
