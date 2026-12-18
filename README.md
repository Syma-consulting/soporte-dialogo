# Soporte Diálogo — Panel de tickets

Frontend con Next.js App Router, React, TypeScript y Tailwind CSS 4. Node.js 22 para desarrollo y compilación. n8n sigue siendo el backend; no hay servidor Node en GitHub Pages.

## Desarrollo local

```bash
npm install
npm run dev
```
Abrir http://localhost:3000. `npm run typecheck` valida tipos; `npm run build` genera `out/`. Modo demo por defecto con seis tickets ficticios. Los cambios de estado de demo se conservan en memoria hasta actualizar la bandeja o recargar la página.

## Estructura

- `src/app`: ruta principal, layout y estilos globales.
- `src/components`: bandeja, indicadores, filtros, tabla, detalle, conversación y correo.
- `src/hooks`: estado y operaciones de tickets.
- `src/services`: cliente HTTP de n8n.
- `src/types`: contratos TypeScript alineados con tabla tickets.
- `src/lib`: datos demo y utilidades.

## GitHub Pages

1. Subir todo el contenido de esta carpeta a la raíz del repositorio, incluyendo `.github/workflows/deploy.yml`. Eliminar el antiguo `index.html` si ya no se utiliza. No subir `node_modules`, `.next`, `out` ni `.env.local`.
2. Settings → Pages → Build and deployment → Source: GitHub Actions (no Deploy from a branch).
3. Hacer push a main o ejecutar manualmente el workflow en Actions. Este compila y publica `out/` con el basePath de Pages.
4. Abrir la URL de Pages. El workflow publica solamente datos de demo, sin variables de integración.

## Integración n8n (pendiente)

Copiar `.env.example` a `.env.local` para desarrollo y configurar URLs HTTPS de pruebas controladas. Las variables NEXT_PUBLIC son públicas y se incorporan durante el build. Nunca incluir tokens o credenciales. No usar datos reales hasta contar con autenticación y autorización en backend y acceso corporativo adecuado. CORS no reemplaza autenticación. GitHub Pages no ejecuta endpoints Node ni protege páginas privadas mediante un login propio del sitio.

| Variable | Método | Contrato |
|---|---|---|
| NEXT_PUBLIC_TICKETS_URL | GET | array de Ticket o {tickets: [...] } |
| NEXT_PUBLIC_TICKET_UPDATE_URL | POST | {numero, estado}; devolver HTTP 2xx al confirmar |
| NEXT_PUBLIC_CONVERSACION_URL | GET | ?session_id=...; array de {rol,texto,fecha} |
| NEXT_PUBLIC_BORRADOR_URL | POST | {numero,tipo_correo}; devolver {asunto,cuerpo} |

Los estados son `abierto`, `en curso`, `resuelto`. El backend valida permisos, datos y actualiza `resuelto_en`. La tabla sesiones contiene IDs, no mensajes; el workflow de conversación debe recuperar el historial desde su fuente real. El panel no envía correos automáticamente: abre el borrador en Outlook para revisión.

Para producción con información corporativa se recomienda un backend autenticado (por ejemplo, proxy Node con identidad corporativa) y hosting con acceso controlado. Este piloto no implementa autenticación. No conectar webhooks públicos con tickets reales.
