import { test as base, expect } from '@playwright/test';

/** Página que falla la prueba si hay errores de consola o violaciones de CSP. */
export const test = base.extend<{ vigilada: void }>({
  vigilada: [
    async ({ page }, use, info) => {
      // En las pruebas de la página 404, el propio 404 de la carga no cuenta como error.
      const es404 = /404|no-existe/.test(info.title);
      const errores: string[] = [];
      page.on('console', (m) => {
        if (m.type() !== 'error') return;
        if (es404 && m.text().includes('status of 404')) return;
        errores.push(m.text());
      });
      page.on('pageerror', (e) => errores.push(e.message));
      await page.addInitScript(() =>
        document.addEventListener('securitypolicyviolation', (e) => console.error(`CSP: ${e.violatedDirective} ${e.blockedURI}`)),
      );
      await use();
      expect(errores, 'errores de consola o de CSP').toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };
