---
trigger: always_on
glob: "*"
description: Directrices de arquitectura y reglas del proyecto de descarga de recibos
---

# Arquitectura y Reglas del Proyecto (Reader of Invoices)

Este documento define la arquitectura actual, analiza críticamente sus fortalezas y limitaciones, y establece las directrices que **todo agente de IA o desarrollador** debe seguir al modificar el código.

---

## 1. Arquitectura del Sistema

El proyecto es una aplicación **Next.js (App Router)** diseñada para ejecutarse de forma **local/de escritorio**.

```mermaid
graph TD
    A[Cliente: React SPA] -- POST /api/download (Stream) --> B[Servidor: Next.js API Route]
    B -- Lanza Instancia --> C[Playwright (Chromium)]
    C -- Automatiza UI --> D[Portal Luz del Sur]
    C -- Descarga PDFs --> E[Carpeta local /downloads]
    B -- SSE (data: JSON) --> A
```

### Componentes Clave
1. **Frontend (`src/app/page.tsx`)**:
   - Interfaz en React que parsea archivos `.txt` de suministros.
   - Consume `/api/download` mediante un lector de stream (`ReadableStream` + `TextDecoder`) para recibir actualizaciones en tiempo real (Server-Sent Events).
2. **Backend / API Route (`src/app/api/download/route.ts`)**:
   - Endpoint dinámico (`force-dynamic`).
   - Controla el ciclo de vida de Playwright (Chromium). Ejecuta descargas secuenciales con pausas de 3 segundos para mitigar bloqueos.
   - Retorna un `Response` con cabeceras de tipo `text/event-stream`.
3. **Selectores y Configuración (`src/constants/Constants.ts`)**:
   - Centraliza los selectores del DOM, tiempos de espera, textos de UI e instrucciones.
4. **Pruebas Automatizadas (`tests/luz-del-sur.spec.ts`)**:
   - Scripts de Playwright para validación e-2-e del flujo de descarga.

---

## 2. Análisis Crítico y Limitaciones

> [!WARNING]
> **Limitación de Entorno Serverless (Vercel, AWS Lambda, etc.)**
> Este proyecto **no es apto para despliegues Serverless estándar**. Los navegadores Playwright superan los límites de tamaño de paquete y tiempo de ejecución (timeouts de 10-15s en planes gratuitos) al procesar descargas masivas secuenciales. Debe mantenerse y ejecutarse de forma **local**.

* **Almacenamiento Local Efímero**: Se escribe directamente a `/downloads` en la raíz del proyecto (`process.cwd()`). En entornos de nube tradicionales esto fallaría debido a sistemas de archivos de solo lectura.
* **Fragilidad de Selectores**: El flujo depende de selectores estáticos y de la presencia de textos como `"Aceptar cookies"`. Cualquier cambio en el portal de Luz del Sur romperá la automatización.
* **Falta de Virtualización**: La lista del frontend renderiza todos los suministros en el DOM. Con archivos `.txt` de gran volumen (+500 suministros), esto puede causar lentitud en React.

---

## 3. Reglas de Desarrollo (Evitar Código Basura)

Para mantener la base de código limpia y libre de redundancias:

1. **Centralización Estricta de Selectores y Textos**:
   - Prohibido harcodear selectores, URLs o textos directamente en componentes o rutas. Todo debe registrarse en [Constants.ts](file:///c:/Users/jchamba/OneDrive - SEIDOR SOLUTIONS S.L/Documentos/pepe/devs/reader-of-invoices/src/constants/Constants.ts).
2. **Respeto por el Diseño CSS**:
   - Se usa CSS vanilla estructurado en [globals.css](file:///c:/Users/jchamba/OneDrive - SEIDOR SOLUTIONS S.L/Documentos/pepe/devs/reader-of-invoices/src/app/globals.css). No uses Tailwind ni utilidades ad-hoc a menos que sea explícitamente requerido.
   - Respeta la paleta basada en naranja (`--primary: #FF7A00`) y fuentes Outfit.
3. **Control de Flujos Asíncronos**:
   - Siempre maneja la limpieza de recursos. En el backend, asegura que `browser.close()` y `page.close()` se ejecuten siempre dentro de bloques `finally`.
   - Mantén pausas prudentes (`delayBetweenDownloads`) para evitar bloqueos del servidor objetivo.
4. **Manejo de Errores Silencioso pero Informativo**:
   - Si un suministro falla, no abortes la descarga completa de la cola. Captura el error individualmente, envía el estado `error` al frontend y continúa con el siguiente suministro.
5. **No Duplicar Lógica**:
   - La lógica de Playwright en tests y en la API debe ser consistente. Si se actualiza el flujo en uno, debe reflejarse en el otro.
