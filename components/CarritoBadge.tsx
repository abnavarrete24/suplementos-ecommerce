"use client";
import Link from "next/link";
import { useCarrito } from "@/lib/carrito";

export default function CarritoBadge() {
  const { cantidadTotal } = useCarrito();

  return (
    <Link
      href="/carrito"
      className="hover:text-acento relative text-sm transition-colors"
      aria-label={`Carrito, ${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"}`}
    >
      Carrito
      {cantidadTotal > 0 && (
        <span className="bg-acento absolute -top-2 -right-4 rounded-full px-1.5 text-xs font-bold text-black">
          {cantidadTotal}
        </span>
      )}
    </Link>
  );
}