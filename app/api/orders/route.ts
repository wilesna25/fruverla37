import { NextResponse } from "next/server";
import { z } from "zod";
import { PRODUCTS } from "../../../lib/products";
import type { OrderFull } from "../../../types/order";
import { appendOrderToSheet } from "../../../lib/googleSheets";
import {
  sendCustomerConfirmation,
  sendDomiciliaryNotification
} from "../../../lib/whatsapp";

const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive()
});

const orderPayloadSchema = z.object({
  customerName: z.string().min(1),
  address: z.string().min(1),
  whatsapp: z.string().min(6),
  notes: z.string().optional(),
  items: z.array(cartItemSchema).min(1)
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = orderPayloadSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos de pedido inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { customerName, address, whatsapp, notes, items } = parsed.data;

    // Enriquecer con datos de producto y calcular totales
    const detailedItems = items
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        const subtotal = product.price * item.quantity;
        return { ...item, product, subtotal };
      })
      .filter(Boolean) as OrderFull["items"];

    if (detailedItems.length === 0) {
      return NextResponse.json(
        { error: "Los productos seleccionados no son válidos." },
        { status: 400 }
      );
    }

    const total = detailedItems.reduce((sum, i) => sum + i.subtotal, 0);

    const now = new Date();
    const order: OrderFull = {
      id: `PED-${now.getTime()}`,
      createdAt: now.toISOString(),
      customerName,
      address,
      whatsapp,
      notes,
      items: detailedItems,
      total
    };

    // 1) Registrar pedido en Google Sheets (best-effort)
    try {
      await appendOrderToSheet(order);
    } catch (sheetError) {
      console.error("Error registrando pedido en Google Sheets:", sheetError);
      // No cortamos el flujo al cliente; solo lo registramos en logs.
    }

    // 2) Enviar mensajes de WhatsApp de forma automática
    try {
      await Promise.all([
        sendCustomerConfirmation(order),
        sendDomiciliaryNotification(order)
      ]);
    } catch (waError) {
      console.error("Error enviando mensajes de WhatsApp:", waError);
      // Aún así respondemos OK si el pedido fue recibido en el servidor.
    }

    return NextResponse.json(
      {
        success: true,
        orderId: order.id,
        total,
        message:
          "Pedido recibido. Se ha enviado confirmación por WhatsApp y se notificó al domiciliario."
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error inesperado en /api/orders:", err);
    return NextResponse.json(
      { error: "Error interno al procesar el pedido." },
      { status: 500 }
    );
  }
}


