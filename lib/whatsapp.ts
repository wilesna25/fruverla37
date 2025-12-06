import type { OrderFull } from "../types/order";

const WHATSAPP_API_BASE =
  process.env.WHATSAPP_API_BASE || "https://graph.facebook.com/v20.0";

function getWhatsAppConfig() {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const domiciliaryPhone = process.env.DOMICILIARY_WHATSAPP_PHONE;

  if (!token || !phoneNumberId) {
    throw new Error(
      "Faltan WHATSAPP_ACCESS_TOKEN o WHATSAPP_PHONE_NUMBER_ID en las variables de entorno."
    );
  }

  return { token, phoneNumberId, domiciliaryPhone };
}

function normalizeColombiaPhone(raw: string) {
  const digits = (raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("57")) return `+${digits}`;
  if (digits.length === 10) return `+57${digits}`;
  return `+${digits}`;
}

async function sendWhatsAppText(to: string, body: string) {
  const { token, phoneNumberId } = getWhatsAppConfig();

  const url = `${WHATSAPP_API_BASE}/${phoneNumberId}/messages`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body }
    })
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Error WhatsApp API:", res.status, text);
    throw new Error("No se pudo enviar el mensaje de WhatsApp.");
  }
}

export async function sendCustomerConfirmation(order: OrderFull) {
  const to = normalizeColombiaPhone(order.whatsapp);
  if (!to) return;

  const items = order.items
    .map(
      (i) =>
        `• ${i.product.name} x${i.quantity} ${i.product.unit} - $${i.subtotal.toLocaleString(
          "es-CO"
        )}`
    )
    .join("\n");

  const message =
    `🍎 FruverLa37 - Confirmación de pedido\n\n` +
    `Hola ${order.customerName}, gracias por tu pedido.\n\n` +
    `📍 Entrega: ${order.address}\n` +
    `🧺 Detalle:\n${items}\n\n` +
    `💰 Total estimado: $${order.total.toLocaleString("es-CO")} COP\n\n` +
    `Nuestro equipo te avisará cuando el domiciliario vaya en camino.`;

  await sendWhatsAppText(to, message);
}

export async function sendDomiciliaryNotification(order: OrderFull) {
  const { domiciliaryPhone } = getWhatsAppConfig();
  if (!domiciliaryPhone) {
    console.warn(
      "DOMICILIARY_WHATSAPP_PHONE no está configurado; no se enviará mensaje al domiciliario."
    );
    return;
  }

  const to = normalizeColombiaPhone(domiciliaryPhone);
  if (!to) return;

  const items = order.items
    .map(
      (i) =>
        `• ${i.product.name} x${i.quantity} ${i.product.unit} - $${i.subtotal.toLocaleString(
          "es-CO"
        )}`
    )
    .join("\n");

  const message =
    `🚚 Nuevo pedido para domicilio - FruverLa37\n\n` +
    `🆔 Pedido: ${order.id}\n` +
    `👤 Cliente: ${order.customerName}\n` +
    `📍 Dirección: ${order.address}\n` +
    (order.notes ? `📝 Notas: ${order.notes}\n` : "") +
    `\n🧺 Detalle:\n${items}\n\n` +
    `💰 Total estimado: $${order.total.toLocaleString("es-CO")} COP\n\n` +
    `Confirma cuando estés en camino.`;

  await sendWhatsAppText(to, message);
}


