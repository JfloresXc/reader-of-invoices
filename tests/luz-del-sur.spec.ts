import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('should download a bill from Luz del Sur', async ({ page }) => {
    await page.goto('https://www.luzdelsur.pe/es/DescargarRecibo');

    // Aceptar cookies para evitar que el banner de privacidad bloquee el clic
    try {
        await page.click('button:has-text("Aceptar cookies")', { timeout: 5000 });
    } catch (e) {
        // El banner de cookies no apareció o ya fue cerrado
    }

    await page.fill('#nroSumin', '1270863');
    await page.click('#btnIngresarRecibo');

    // Esperar a que aparezca el botón del modal en vez de verificar si .modal-content es null.
    // (El DOM tiene otros modales de bootstrap estáticos, por lo que '.modal-content' nunca es null)
    await page.waitForSelector('#btnHacerloOtroMomentoCC1', { state: 'visible' });

    await page.click('#btnHacerloOtroMomentoCC1');

    // Preparar la escucha del evento de descarga antes de hacer clic en el botón de descargar
    const downloadPromise = page.waitForEvent('download');

    // Hacer clic en el único botón de descarga
    await page.click('#btnDescargar');

    // Esperar a que se complete la descarga
    const download = await downloadPromise;

    // Asegurar que la carpeta downloads/ exista en la raíz del proyecto
    const downloadPath = path.join(__dirname, '../downloads/recibo-luz.pdf');
    const downloadDir = path.dirname(downloadPath);
    if (!fs.existsSync(downloadDir)) {
        fs.mkdirSync(downloadDir, { recursive: true });
    }

    // Guardar el archivo en la ruta designada
    await download.saveAs(downloadPath);
    console.log(`Recibo guardado exitosamente en: ${downloadPath}`);
});
