
const { test, expect } = require('@playwright/test');

const routes = [
    '/',
    '/habilidades',
    '/proyectos',
    '/contacto'
];

for (const route of routes) {
    for (const language of ['es', 'en']) {
        test(`SEO ${language}: ${route}`, async ({ page }) => {
            await page.goto(`${route}?lang=${language}`);

            await expect(page.locator('title')).toHaveCount(1);

            await expect(
                page.locator('meta[name="description"]')
            ).toHaveAttribute('content', /.+/);

            const canonical = page.locator('link[rel="canonical"]');

            await expect(canonical).toHaveCount(1);

            await expect(canonical).toHaveAttribute(
                'href',
                `https://jose-varela-portafolio.onrender.com${route}?lang=${language}`
            );

            await expect(
                page.locator('link[hreflang="es"]')
            ).toHaveCount(1);

            await expect(
                page.locator('link[hreflang="en"]')
            ).toHaveCount(1);

            await expect(
                page.locator('meta[property="og:image"]')
            ).toHaveAttribute('content', /jose-varela\.png/);

            await expect(
                page.locator('meta[name="twitter:card"]')
            ).toHaveAttribute('content', 'summary_large_image');

            await expect(page.locator('html')).toHaveAttribute(
                'lang',
                language
            );
        });
    }
}
