import { NextRequest } from 'next/server';
import { chromium } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { SELECTORS, CONFIG } from '../../../constants/Constants';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const { supplies, headed, service } = await req.json();

  if (!supplies || !Array.isArray(supplies) || supplies.length === 0) {
    return new Response(JSON.stringify({ error: 'Lista de suministros no válida' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const encoder = new TextEncoder();
  const customReadable = new ReadableStream({
    async start(controller) {
      const sendUpdate = (id: string, status: string, message?: string) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: 'update', id, status, message })}\n\n`)
        );
      };

      let browser;
      try {
        browser = await chromium.launch({ headless: !headed });
        const context = await browser.newContext();

        const downloadsDir = path.join(process.cwd(), 'downloads');
        if (!fs.existsSync(downloadsDir)) {
          fs.mkdirSync(downloadsDir, { recursive: true });
        }

        for (let i = 0; i < supplies.length; i++) {
          const supply = supplies[i];
          sendUpdate(supply, 'processing');

          let page;
          try {
            page = await context.newPage();

            if (service === 'luz-del-sur') {
              await page.goto(CONFIG.luzdelSurUrl);

              try {
                await page.click(SELECTORS.cookieAcceptButton, { timeout: CONFIG.cookieTimeout });
              } catch (e) {
              }

              await page.fill(SELECTORS.nroSuminInput, supply);
              await page.click(SELECTORS.btnIngresarRecibo);

              await page.waitForSelector(SELECTORS.btnHacerloOtroMomentoCC1, {
                state: 'visible',
                timeout: CONFIG.modalTimeout,
              });
              await page.click(SELECTORS.btnHacerloOtroMomentoCC1);

              const downloadPromise = page.waitForEvent('download', { timeout: CONFIG.downloadTimeout });
              await page.click(SELECTORS.btnDescargar);
              const download = await downloadPromise;

              const filePath = path.join(downloadsDir, `recibo_luz_${supply}.pdf`);
              await download.saveAs(filePath);
            } else {
              throw new Error(`Servicio '${service}' no implementado`);
            }
            
            sendUpdate(supply, 'success');
          } catch (err: any) {
            sendUpdate(supply, 'error', err.message || 'Error desconocido');
          } finally {
            if (page) {
              await page.close();
            }
          }

          if (i < supplies.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, CONFIG.delayBetweenDownloads));
          }
        }
      } catch (err: any) {
        controller.error(err);
      } finally {
        if (browser) {
          await browser.close();
        }
        controller.close();
      }
    },
  });

  return new Response(customReadable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
