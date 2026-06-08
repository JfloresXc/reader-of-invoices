# Portal de Recibos Luz del Sur

Aplicación web local desarrollada en React/Next.js y Playwright para realizar descargas masivas y automatizadas de recibos de luz por número de suministro.

## Características

- Subida de un archivo de texto (`.txt`) con los números de suministro (uno por línea).
- Descarga automatizada y secuencial de recibos directamente a la carpeta local `/downloads`.
- Pausas aleatorias y secuenciales para mitigar bloqueos de IP de red.
- Barra de progreso interactiva y detalle del estado de cada descarga en tiempo real mediante Server-Sent Events (SSE).
- Selector de ejecución con navegador visible (Headed) u oculto (Headless) en segundo plano.
- Diseño minimalista, profesional y adaptativo en tonos naranjas.

## Requisitos Previos

- Node.js (versión 18 o superior)
- Navegador Google Chrome / Chromium instalado a través de Playwright.

## Instalación

1. Instalar las dependencias de Node.js necesarias para ejecutar la interfaz web y la API:
   ```bash
   npm install
   ```

2. Instalar los navegadores requeridos por Playwright para la automatización:
   ```bash
   npx playwright install chromium
   ```

## Ejecución del Portal Web

1. Iniciar el servidor local de desarrollo:
   ```bash
   npm run dev
   ```

2. Abrir en tu navegador preferido la siguiente dirección:
   ```
   http://localhost:3000
   ```

## Guía de Uso

1. **Preparar el Archivo:** Crea un archivo de texto plano (`.txt`) que contenga un número de suministro por línea. Por ejemplo:
   ```text
   1270863
   9876543
   1234567
   ```
2. **Subir Archivo:** Arrastra el archivo `.txt` a la zona de subida o haz clic en ella para seleccionarlo. El sistema analizará los suministros válidos y mostrará el conteo total.
3. **Seleccionar Modo:** Si deseas visualizar cómo el robot abre la ventana del navegador y realiza el llenado del formulario, marca la casilla **"Mostrar navegador durante la descarga (Modo Headed)"**. Por defecto, se ejecutará de forma invisible en segundo plano.
4. **Iniciar Proceso:** Haz clic en **"Iniciar Descarga"**. El sistema cambiará los estados de los suministros en tiempo real y mostrará el avance en la barra superior.
5. **Ver Archivos Descargados:** Una vez completado el proceso, los PDFs correspondientes a cada suministro se habrán guardado de forma directa en el directorio local:
   ```
   /downloads
   ```
   Cada archivo llevará el formato: `recibo_[NUMERO_SUMINISTRO].pdf`.
