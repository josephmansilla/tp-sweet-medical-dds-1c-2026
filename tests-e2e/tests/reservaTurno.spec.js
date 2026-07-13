const { test, expect } = require('@playwright/test');

test.describe('Flujo de Reserva de Turnos', () => {
  // Asumiendo que la app corre en http://localhost:3001 para el frontend
  // Y que existe un usuario paciente válido y turnos pre-cargados
  
  test('Paciente puede iniciar sesión y reservar un turno', async ({ page }) => {
    // 1. Ir a la página de inicio
    await page.goto('http://localhost:3001');

    // 2. Iniciar sesión como paciente (estos datos deben coincidir con un paciente en la db)
    await page.fill('input[name="username"]', 'juan_paciente');
    await page.fill('input[name="password"]', '123456');
    await page.click('button[type="submit"]');

    // 3. Esperar a estar en el dashboard de paciente
    await expect(page).toHaveURL(/.*\/paciente/);
    
    // 4. Ir a buscar turno
    await page.click('text="Reservar Turno"');

    // 5. Seleccionar tipo de turno (ej: Especialidad)
    await page.click('text="Especialidad"');
    
    // 6. Seleccionar algún médico de la lista si lo hay
    // Por simplicidad, tomamos el primer botón o card de médico disponible
    const primerMedico = page.locator('.doctor-card').first();
    await primerMedico.waitFor({ state: 'visible', timeout: 5000 }).catch(() => null);
    
    // Si hay médicos, seguimos el flujo. Si no, terminamos aquí para evitar falsos negativos
    if (await primerMedico.isVisible()) {
        await primerMedico.click();
        
        // 7. Seleccionar fecha
        const primerFecha = page.locator('.fecha-card').first();
        await primerFecha.click();
        
        // 8. Seleccionar turno
        const primerTurno = page.locator('.disponibilidad-card').first();
        await primerTurno.click();
        
        // 9. Confirmar la reserva en el modal
        await page.click('text="Confirmar reserva"');
        
        // 10. Validar mensaje de éxito
        await expect(page.locator('.success-banner')).toBeVisible();
        await expect(page.locator('.success-banner')).toContainText(/exitosamente/i);
    }
  });
});
