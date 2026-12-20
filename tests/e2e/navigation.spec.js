
const { test, expect } = require('@playwright/test');

test('navegación principal en español', async ({ page }) => {
    await page.goto('/?lang=es');

    await expect(page.locator('html')).toHaveAttribute('lang', 'es');

    const navigation = page.locator('#primary-navigation');

    for (const name of ['Competencias', 'Proyectos', 'Contacto']) {
        await expect(
            navigation.getByRole('link', { name, exact: true })
        ).toBeVisible();
    }

    await navigation.getByRole('link', {
        name: 'Competencias',
        exact: true
    }).click();

    await expect(page).toHaveURL(/\/habilidades\?lang=es/);
});

test('selector de idioma conserva la página actual', async ({ page }) => {
    await page.goto('/proyectos?lang=es');

    await page.locator('.language-switch a[lang="en"]').click();

    await expect(page).toHaveURL(/\/proyectos\?lang=en/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('menú móvil abre y cierra con Escape', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?lang=es');

    const toggle = page.locator('.nav-toggle');
    const navigation = page.locator('#primary-navigation');

    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await toggle.click();

    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(navigation).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(navigation).toBeHidden();
});
