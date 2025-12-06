import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "FruverLa37 - Pedidos a domicilio",
  description: "Automatiza pedidos de frutas y verduras en el barrio Cervantes"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <header className="mb-6 border-b border-slate-200 pb-4">
            <h1 className="text-2xl font-bold text-emerald-700">
              FruverLa37 - Pedidos a domicilio
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Haz tu pedido de frutas y verduras para el barrio Cervantes.
            </p>
          </header>
          <main>{children}</main>
          <footer className="mt-8 text-xs text-slate-500 text-center">
            Sistema automatizado de pedidos · Desarrollado para FruverLa37
          </footer>
        </div>
      </body>
    </html>
  );
}


