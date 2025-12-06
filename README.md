## FruverLa37 - Automatización de Pedidos a Domicilio

Aplicación Next.js lista para desplegar en Vercel que permite a los clientes hacer pedidos de frutas y verduras y **automatiza**:

- Registro del pedido en Google Sheets.
- Envío de confirmación por WhatsApp al cliente.
- Notificación automática por WhatsApp al domiciliario.

### 1. Stack

- **Next.js 14 (App Router)** desplegado en **Vercel**.
- **TypeScript**.
- **Google Sheets API** vía `googleapis`.
- **WhatsApp Cloud API** (Graph API de Meta).

### 2. Configuración de variables de entorno

En Vercel, crea las siguientes variables de entorno (Project → Settings → Environment Variables):

- **GOOGLE_SERVICE_ACCOUNT_EMAIL**: email del service account de Google con acceso de edición al Sheet.
- **GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY**: private key del service account. Si la copias desde la consola de Google, reemplaza los saltos de línea por `\n`.
- **GOOGLE_SHEETS_SPREADSHEET_ID**: ID del documento de Google Sheets donde quieres registrar los pedidos.
- **GOOGLE_SHEETS_ORDERS_SHEET_NAME** (opcional, por defecto `Pedidos`): nombre de la pestaña donde se añadirán las filas.

Para WhatsApp Cloud API:

- **WHATSAPP_ACCESS_TOKEN**: token de acceso de la app de Meta para WhatsApp Cloud API.
- **WHATSAPP_PHONE_NUMBER_ID**: `phone_number_id` provisto por Meta (no es el número en sí, es el ID del recurso).
- **DOMICILIARY_WHATSAPP_PHONE**: número de WhatsApp del domiciliario (ej. `3001234567` para Colombia).

### 3. Flujo de funcionamiento

1. El cliente selecciona productos y completa sus datos en la página principal (`app/page.tsx`).
2. El formulario hace un `POST` a `/api/orders` con el carrito y los datos del cliente.
3. La ruta `app/api/orders/route.ts`:
   - Valida el payload con `zod`.
   - Calcula los subtotales y el total.
   - Llama a `appendOrderToSheet` para registrar el pedido en Google Sheets.
   - Llama a `sendCustomerConfirmation` y `sendDomiciliaryNotification` para enviar WhatsApps automáticos.
4. El cliente ve un mensaje de éxito en la web y recibe la confirmación en su WhatsApp; el domiciliario recibe el detalle del pedido de forma automática.

### 4. Desarrollo local

1. Instala dependencias:

```bash
npm install
```

2. Ejecuta el servidor de desarrollo:

```bash
npm run dev
```

3. Abre `http://localhost:3000` en el navegador.

> Nota: en local, si no configuras las variables de entorno o las APIs externas, el front-end funcionará pero las llamadas a Google Sheets / WhatsApp fallarán y se registrará el error en logs del servidor.


