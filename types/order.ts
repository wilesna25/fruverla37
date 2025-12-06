import type { Product } from "../lib/products";

export type CartItem = {
  productId: string;
  quantity: number;
};

export type OrderPayload = {
  customerName: string;
  address: string;
  whatsapp: string;
  notes?: string;
  items: CartItem[];
};

export type OrderItemDetailed = CartItem & {
  product: Product;
  subtotal: number;
};

export type OrderFull = {
  id: string;
  createdAt: string;
  customerName: string;
  address: string;
  whatsapp: string;
  notes?: string;
  items: OrderItemDetailed[];
  total: number;
};


