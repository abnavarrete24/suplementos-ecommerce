import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatearPrecio } from "@/lib/formato";
import { prisma } from "@/lib/prisma";
import { verificarSesion } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Detalle del pedido",
};

/** El id es un uuid: si no tiene esa forma, Postgres fallaría al castearlo. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const formateadorFecha = new Intl.DateTimeFormat("es", {
  dateStyle: "long",
  timeStyle: "short",
});

export default async function PedidoPage({
  params,
  searchParams,
}: PageProps<"/pedidos/[id]">) {
  const { id } = await params;
  const { nuevo } = await searchParams;
  const sesion = await verificarSesion();

  if (!UUID.test(id)) {
    notFound();
  }

  const pedido = await prisma.pedido.findUnique({
    where: { id, usuarioId: sesion.usuarioId },
    include: {
      detalles: {
        orderBy: { id: "asc" },
        include: {
          variante: {
            include: {
              producto: {
                select: { nombre: true, imagen: true, categoria: true, id: true },
              },
            },
          },
        },
      },
    },
  });

  if (!pedido) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      {nuevo === "1" ? (
        <>
          <p className="text-exito font-semibold">Pedido confirmado</p>
          <h1 className="mt-1 text-3xl font-bold">¡Gracias por tu compra!</h1>
        </>
      ) : (
        <>
          <Link
            href="/pedidos"
            className="text-texto-secundario hover:text-acento text-sm"
          >
            ← Mis pedidos
          </Link>
          <h1 className="mt-1 text-3xl font-bold">
            Pedido #{pedido.id.slice(0, 8)}
          </h1>
        </>
      )}

      <dl className="text-texto-secundario mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt>Número</dt>
        <dd className="font-mono">{pedido.id}</dd>
        <dt>Fecha</dt>
        <dd>{formateadorFecha.format(pedido.fecha)}</dd>
        <dt>Estado</dt>
        <dd className="capitalize">{pedido.estado}</dd>
      </dl>

      {pedido.destinatario && (
        <section className="bg-fondo-secundario mt-6 rounded-xl p-4 text-sm">
          <h2 className="font-semibold mb-2">Dirección de envío</h2>
          <p>{pedido.destinatario}</p>
          <p className="text-texto-secundario">
            {pedido.calle} 
            {pedido.depto && `, ${pedido.depto}`}
          </p>
          <p className="text-texto-secundario">
            {pedido.comuna}, {pedido.region}
          </p>
          <p className="text-texto-secundario">{pedido.telefono}</p>
        </section>
      )}

      <ul className="mt-8 flex flex-col gap-4">
        {pedido.detalles.map((detalle) => {
          const { variante } = detalle;
          const etiqueta =
            [variante.sabor, variante.tamano].filter(Boolean).join(" · ") ||
            "Único";

          return (
            <li
              key={detalle.id}
              className="bg-fondo-secundario flex flex-wrap items-center gap-4 rounded-xl p-4"
            >
              <Link
                href={`/productos/${variante.producto.categoria}/${variante.producto.id}`}
                className="bg-background relative aspect-square w-16 shrink-0 overflow-hidden rounded-lg"
              >
                <Image
                  src={variante.producto.imagen}
                  alt={variante.producto.nombre}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </Link>

              <div className="min-w-40 flex-1">
                <p className="font-semibold">{variante.producto.nombre}</p>
                <p className="text-texto-secundario text-sm">{etiqueta}</p>
                <p className="text-texto-secundario text-sm">
                  {detalle.cantidad} × {formatearPrecio(Number(detalle.precioUnitario))}
                </p>
              </div>

              <p className="ml-auto font-bold">
                {formatearPrecio(
                  Number(detalle.precioUnitario) * detalle.cantidad,
                )}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="bg-fondo-secundario mt-6 flex items-center justify-between rounded-xl p-4">
        <span className="font-semibold">Total</span>
        <span className="text-acento text-2xl font-bold">
          {formatearPrecio(Number(pedido.total))}
        </span>
      </div>

      <Link
        href="/productos"
        className="text-texto-secundario hover:text-acento mt-8 inline-block text-sm"
      >
        ← Seguir comprando
      </Link>
    </div>
  );
}