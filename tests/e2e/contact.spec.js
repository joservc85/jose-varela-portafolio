
const { test, expect } = require('@playwright/test');

test('formulario de contacto presenta todos sus campos', async ({ page }) => {
    await page.goto('/contacto?lang=es');

    const form = page.locator('.contact-v3-form');

    await expect(form).toBeVisible();
    await expect(page.locator('#nombre')).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#asunto')).toBeVisible();
    await expect(page.locator('#mensaje')).toBeVisible();

    await expect(page.locator('#nombre')).toHaveAttribute('required', '');
    await expect(page.locator('#email')).toHaveAttribute('required', '');
    await expect(page.locator('#asunto')).toHaveAttribute('required', '');
    await expect(page.locator('#mensaje')).toHaveAttribute('required', '');
});

test('validaciones HTML impiden campos vacíos y correos inválidos', async ({ page }) => {
    await page.goto('/contacto?lang=es');

    const form = page.locator('.contact-v3-form');

    const emptyValidity = await form.evaluate(element => element.checkValidity());

    expect(emptyValidity).toBe(false);

    await page.locator('#nombre').fill('Jose Varela');
    await page.locator('#email').fill('correo-invalido');
    await page.locator('#asunto').fill('Oportunidad laboral');
    await page.locator('#mensaje').fill('Estoy interesado en una oportunidad profesional.');

    const invalidEmail = await page.locator('#email').evaluate(
        element => element.checkValidity()
    );

    expect(invalidEmail).toBe(false);
});


test('enlaces profesionales están presentes', async ({ page }) => {
    await page.goto('/contacto?lang=es');

    const network = page.locator('.contact-v3-aside');

    await expect(
        network.locator('a.contact-v3-link[href="mailto:jrvc85@gmail.com"]')
    ).toBeVisible();

    await expect(
        network.locator('a.contact-v3-link[href*="linkedin.com"]')
    ).toBeVisible();

    await expect(
        network.locator('a.contact-v3-link[href="https://github.com/joservc85"]')
    ).toBeVisible();
});
