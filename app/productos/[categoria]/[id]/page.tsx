import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import SelectorVariantes from "../../../../components/SelectorVariantes";
import { categorias, esCategoriaValida } from "../../../../lib/categorias";
import { prisma } from "../../../../lib/prisma";
import Link from "next/link";

export async function generateMetadata({
  params,
}: PageProps<"/productos/[categoria]/[id]">): Promise<Metadata> {
  const { id } = await params;

  const producto = await prisma.producto.findUnique({
    where: { id },
    select: { nombre: true, descripcion: true },
  });

  if (!producto) {
    return { title: "Producto no encontrado" };
  }

  return {
    title: producto.nombre,
    description: producto.descripcion,
  };
}

export default async function ProductoPage({
  params,
}: PageProps<"/productos/[categoria]/[id]">) {
  const { categoria, id } = await params;

  if (!esCategoriaValida(categoria)) {
    notFound();
  }

  const producto = await prisma.producto.findUnique({
    where: { id },
    include: { variantes: { orderBy: { precio: "asc" } } },
  });

  if (!producto || producto.categoria !== categoria) {
    notFound();
  }

  /*const precioDesde =
    producto.variantes.length > 0
      ? Number(producto.variantes[0].precio)
      : Number(producto.precioBase);*/

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <Link
        href={`/productos/${categoria}`}
        className="text-texto-secundario hover:text-foreground text-sm"
      >
        ← {categorias[categoria].nombre}
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="bg-fondo-secundario relative aspect-square overflow-hidden rounded-xl">
          <Image
            src={producto.imagen}
            alt={producto.nombre}
            fill
            loading="eager"
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold">{producto.nombre}</h1>

          <p className="text-texto-secundario">{producto.descripcion}</p>

          <SelectorVariantes
            producto={{
              id: producto.id,
              nombre: producto.nombre,
              imagen: producto.imagen,
              categoria: producto.categoria,
            }}
            variantes={producto.variantes.map((v) => ({
              id: v.id,
              sabor: v.sabor,
              tamano: v.tamano,
              precio: Number(v.precio),
              stock: v.stock,
            }))}
          />

          {producto.infoNutricional && (
            <section className="bg-fondo-secundario mt-2 rounded-xl p-4">
              <h2 className="font-semibold">Información nutricional</h2>
              <p className="text-texto-secundario mt-1 text-sm">
                {producto.infoNutricional}
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}