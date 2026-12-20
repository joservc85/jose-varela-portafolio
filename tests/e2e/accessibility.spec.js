
const { test, expect } = require('@playwright/test');
const fs = require('node:fs');

const axePath = require.resolve('axe-core/axe.min.js');
const axeSource = fs.readFileSync(axePath, 'utf8');

const routes = [
    '/?lang=es',
    '/?lang=en',
    '/habilidades?lang=es',
    '/habilidades?lang=en',
    '/proyectos?lang=es',
    '/proyectos?lang=en',
    '/contacto?lang=es',
    '/contacto?lang=en'
];

for (const route of routes) {
    test(`auditoría axe-core: ${route}`, async ({ page }) => {

        // Evitar medir elementos durante animaciones de entrada.
        await page.emulateMedia({
            reducedMotion: 'reduce'
        });

        await page.route('**/__test__/axe.min.js', async request => {
            await request.fulfill({
                status: 200,
                contentType: 'application/javascript; charset=utf-8',
                body: axeSource
            });
        });

        await page.goto(route);

        // Esperar a que terminen de cargar las fuentes.
        await page.evaluate(async () => {
            await document.fonts.ready;

            await new Promise(resolve => {
                requestAnimationFrame(() => {
                    requestAnimationFrame(resolve);
                });
            });
        });

        await page.addScriptTag({
            url: '/__test__/axe.min.js'
        });

        const results = await page.evaluate(async () => {
            return await axe.run(document, {
                runOnly: {
                    type: 'tag',
                    values: [
                        'wcag2a',
                        'wcag2aa',
                        'wcag21a',
                        'wcag21aa',
                        'wcag22aa'
                    ]
                }
            });
        });


        const violations = results.violations.map(item => ({
            id: item.id,
            impact: item.impact,
            description: item.description,

            nodes: item.nodes.map(node => ({
                target: node.target,
                html: node.html,
                failureSummary: node.failureSummary
            }))
        }));

        if (violations.length) {
            console.log(JSON.stringify(violations, null, 2));
        }

        expect(
            violations,
            `Infracciones de accesibilidad en ${route}`
        ).toEqual([]);
    });
}
