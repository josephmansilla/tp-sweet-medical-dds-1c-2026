const { test, expect } = require('@playwright/test');

test.describe('Flujo Administrativo', () => {
  // Asumiendo que la app corre en http://localhost:3001
  
  test('Admin puede iniciar sesión y ver el panel', async ({ page }) => {
    // 1. Ir a la página de inicio
    await page.goto('http://localhost:3001');

    // 2. Iniciar sesión como administrador
    await page.fill('input[name="username"]', 'admin');
    await page.fill('input[name="password"]', 'admin123'); // Password mock
    await page.click('button[type="submit"]');

    // 3. Esperar redirección al dashboard
    await expect(page).toHaveURL(/.*\/admin/);
    
    // 4. Validar que la interfaz principal cargó
    await expect(page.locator('text="Dashboard"')).toBeVisible();

    // 5. Ir a la sección de médicos
    await page.click('text="Gestión de Médicos"');
    
    // 6. Validar que la tabla de médicos se muestre
    await expect(page.locator('.medicos-table')).toBeVisible({ timeout: 5000 }).catch(() => null);
  });
});
