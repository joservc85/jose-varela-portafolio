
const { test, expect } = require('@playwright/test');

const viewports = [
    { name: 'mobile', width: 390, height: 844 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1440, height: 900 }
];

const routes = [
    '/?lang=es',
    '/habilidades?lang=es',
    '/proyectos?lang=es',
    '/contacto?lang=es'
];

for (const viewport of viewports) {
    test(`responsive sin desbordamientos: ${viewport.name}`, async ({ page }) => {
        await page.setViewportSize({
            width: viewport.width,
            height: viewport.height
        });

        for (const route of routes) {
            await page.goto(route);

            const dimensions = await page.evaluate(() => ({
                documentWidth: document.documentElement.scrollWidth,
                viewportWidth: document.documentElement.clientWidth
            }));

            expect(
                dimensions.documentWidth,
                `Desbordamiento horizontal en ${route} a ${viewport.width}px`
            ).toBeLessThanOrEqual(dimensions.viewportWidth);

            await expect(page.locator('main#main-content')).toBeVisible();
        }
    });
}
