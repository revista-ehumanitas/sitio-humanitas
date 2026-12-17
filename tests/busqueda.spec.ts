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
  await page.goto('/buscar/?q=zzzzqqq');
  await expect(page.getByText('No hay resultados.', { exact: false })).toBeVisible();
});
