import { google } from "googleapis";
import type { OrderFull } from "../types/order";

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

function getJwtClient() {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!clientEmail || !privateKey) {
    throw new Error(
      "Faltan GOOGLE_SERVICE_ACCOUNT_EMAIL o GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY en las variables de entorno."
    );
  }

  // Vercel almacena saltos de línea de la private key escapados; los restauramos
  const fixedKey = privateKey.replace(/\\n/g, "\n");

  return new google.auth.JWT({
    email: clientEmail,
    key: fixedKey,
    scopes: SCOPES
  });
}

export async function appendOrderToSheet(order: OrderFull) {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const sheetName = process.env.GOOGLE_SHEETS_ORDERS_SHEET_NAME || "Pedidos";

  if (!spreadsheetId) {
    throw new Error(
      "Falta GOOGLE_SHEETS_SPREADSHEET_ID en las variables de entorno."
    );
  }

  const auth = getJwtClient();
  const sheets = google.sheets({ version: "v4", auth });

  const itemsSummary = order.items
    .map(
      (i) =>
        `${i.product.name} x${i.quantity} ${i.product.unit} - $${i.subtotal.toLocaleString(
          "es-CO"
        )}`
    )
    .join(" | ");

  const values = [
    [
      new Date(order.createdAt),
      order.id,
      order.customerName,
      order.address,
      order.whatsapp,
      order.notes || "",
      itemsSummary,
      order.total
    ]
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${sheetName}!A:H`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values
    }
  });
}


