import type { Prisma } from "@/app/generated/prisma/client";

type ProductoConVariantes = {
  precioBase: Prisma.Decimal;
  variantes: { precio: Prisma.Decimal }[];
};

/** Precio más bajo entre las variantes; si no hay ninguna, el precio base. */
export function precioDesde(producto: ProductoConVariantes): number {
  const precios = producto.variantes.map((v) => Number(v.precio));

  return precios.length > 0
    ? Math.min(...precios)
    : Number(producto.precioBase);
}

/** Un producto está agotado si tiene variantes y todas están en cero. */
export function estaAgotado(producto: {
  variantes: { stock: number }[];
}): boolean {
  return (
    producto.variantes.length > 0 &&
    producto.variantes.every((v) => v.stock === 0)
  );
}
