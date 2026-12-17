import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './ayudas';

const paginas = ['/', '/ediciones/', '/ediciones/11/', '/ediciones/11/ver-lo-que-ya-estaba-ahi-efemerides-y-memoria-en-la-escuela/', '/ediciones/11/abuelo-en-oleo-pastel/', '/autores/', '/secciones/', '/palabras-clave/', '/buscar/?q=cartografía', '/como-publicar/', '/no-existe/'];

for (const ruta of paginas) {
  test(`sin violaciones serias ni críticas (WCAG 2.2 AA): ${ruta}`, async ({ page }) => {
    await page.goto(ruta);
    if (ruta.startsWith('/buscar')) await expect(page.locator('#resultados li').first()).toBeVisible();
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const graves = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  });
}
