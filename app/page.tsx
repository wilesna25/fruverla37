"use client";

import { useState } from "react";
import { PRODUCTS } from "../lib/products";
import type { CartItem, OrderPayload } from "../types/order";

export default function HomePage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addToCart = (productId: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return prev;
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const total = cart.reduce((sum, item) => {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    if (!product) return sum;
    return sum + product.price * item.quantity;
  }, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!name || !address || !whatsapp) {
      setError("Por favor completa nombre, dirección y WhatsApp.");
      return;
    }
    if (cart.length === 0) {
      setError("Agrega al menos un producto al carrito.");
      return;
    }

    const payload: OrderPayload = {
      customerName: name,
      address,
      whatsapp,
      notes,
      items: cart
    };

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al enviar el pedido.");
      }

      setMessage(
        "✅ Pedido enviado. Recibirás una confirmación por WhatsApp y el domiciliario será notificado automáticamente."
      );
      setCart([]);
      setName("");
      setAddress("");
      setWhatsapp("");
      setNotes("");
    } catch (err: any) {
      setError(err.message || "Ocurrió un error al procesar el pedido.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {message && (
        <div className="rounded-md bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <section>
        <h2 className="text-lg font-semibold text-slate-800 mb-2">
          Selecciona tus productos
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PRODUCTS.map((product) => {
            const inCart = cart.find((c) => c.productId === product.id);
            return (
              <div
                key={product.id}
                className="border border-slate-200 rounded-md p-3 bg-white flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-medium text-slate-900">
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {product.unit} · ${product.price.toLocaleString("es-CO")}{" "}
                        COP
                      </p>
                    </div>
                    {product.tag && (
                      <span className="text-[10px] px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
                        {product.tag}
                      </span>
                    )}
                  </div>
                  {product.description && (
                    <p className="text-xs text-slate-500 mt-1">
                      {product.description}
                    </p>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  {!inCart ? (
                    <button
                      type="button"
                      onClick={() => addToCart(product.id)}
                      className="text-xs px-3 py-1.5 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 transition"
                    >
                      Agregar
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(product.id, inCart.quantity - 1)
                        }
                        className="w-7 h-7 rounded-md border border-slate-300 flex items-center justify-center text-sm"
                      >
                        -
                      </button>
                      <span className="text-sm font-medium">
                        {inCart.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(product.id, inCart.quantity + 1)
                        }
                        className="w-7 h-7 rounded-md border border-slate-300 flex items-center justify-center text-sm"
                      >
                        +
                      </button>
                    </div>
                  )}
                  {inCart && (
                    <span className="text-xs text-slate-600">
                      Subtotal: $
                      {(product.price * inCart.quantity).toLocaleString(
                        "es-CO"
                      )}{" "}
                      COP
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border border-slate-200 rounded-md bg-white p-4">
        <h2 className="text-lg font-semibold text-slate-800 mb-3">
          Datos para el domicilio
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nombre completo
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Dirección exacta en Cervantes
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              required
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Ej: Cra 23 #37-12, Torre 3, Apto 502.
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              WhatsApp
            </label>
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              placeholder="Ej: 3001234567"
              required
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Usaremos este número para enviarte la confirmación del pedido.
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Notas para el domiciliario (opcional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              rows={2}
              placeholder="Ej: Llamar al llegar, pago en efectivo."
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200 mt-2">
            <div>
              <p className="text-xs text-slate-500">
                Total estimado (puede variar un poco según el peso real).
              </p>
              <p className="text-lg font-semibold text-emerald-700">
                ${total.toLocaleString("es-CO")} COP
              </p>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-md bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Enviando pedido..." : "Enviar pedido a domicilio"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}


