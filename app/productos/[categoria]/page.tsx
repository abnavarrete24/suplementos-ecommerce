import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ProductCard from "../../../components/ProductCard";
import { categorias, esCategoriaValida } from "../../../lib/categorias";
import { prisma } from "../../../lib/prisma";
import { estaAgotado, precioDesde } from "../../../lib/productos";

export async function generateMetadata({
  params,
}: PageProps<"/productos/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;

  if (!esCategoriaValida(categoria)) {
    return { title: "Categoría no encontrada" };
  }

  return {
    title: categorias[categoria].nombre,
    description: categorias[categoria].descripcion,
  };
}

export default async function CategoriaPage({
  params,
}: PageProps<"/productos/[categoria]">) {
  const { categoria } = await params;

  if (!esCategoriaValida(categoria)) {
    notFound();
  }

  const productos = await prisma.producto.findMany({
    where: { categoria, activo: true },
    orderBy: { nombre: "asc" },
    include: {
      variantes: {
        select: { precio: true, stock: true },
      },
    },
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">{categorias[categoria].nombre}</h1>
        <p className="text-texto-secundario mt-2">
          {categorias[categoria].descripcion}
        </p>
      </header>

      {productos.length === 0 ? (
        <p className="text-texto-secundario bg-fondo-secundario rounded-xl p-8 text-center">
          Todavía no hay productos en esta categoría.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {productos.map((producto) => (
            <ProductCard
              key={producto.id}
              id={producto.id}
              categoria={categoria}
              nombre={producto.nombre}
              precio={precioDesde(producto)}
              imagen={producto.imagen}
              variantes={producto.variantes.length}
              agotado={estaAgotado(producto)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
