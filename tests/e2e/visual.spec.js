
const { test, expect } = require('@playwright/test');

const routes = [
    '/',
    '/habilidades',
    '/proyectos',
    '/contacto'
];

test('fotografía WebP del Hero carga correctamente', async ({ page }) => {
    await page.goto('/?lang=es');

    const image = page.locator('.hero-v3-image img');

    await expect(image).toBeVisible();

    const imageState = await image.evaluate(element => ({
        complete: element.complete,
        width: element.naturalWidth,
        height: element.naturalHeight
    }));

    expect(imageState.complete).toBe(true);
    expect(imageState.width).toBeGreaterThan(0);
    expect(imageState.height).toBeGreaterThan(0);
});

test('las páginas principales no presentan errores JavaScript', async ({ page }) => {
    const errors = [];

    page.on('pageerror', error => {
        errors.push(error.message);
    });

    for (const route of routes) {
        await page.goto(`${route}?lang=es`);
        await expect(page.locator('main#main-content')).toBeVisible();
    }

    expect(errors).toEqual([]);
});

test('los recursos CSS y JavaScript principales responden correctamente', async ({ request }) => {
    for (const resource of [
        '/css/styles.css',
        '/css/portfolio.css',
        '/js/site.js',
        '/img/jose-varela.webp'
    ]) {
        const response = await request.get(resource);

        expect(
            response.status(),
            `Recurso no disponible: ${resource}`
        ).toBe(200);
    }
});
