"use client";
import Image from "next/image";
import Link from "next/link";
import { useCarrito } from "@/lib/carrito";
import { formatearPrecio } from "@/lib/formato";
import BotonConfirmarPedido from "@/components/BotonConfirmarPedido";

export default function ListaCarrito({ conSesion }: { conSesion: boolean }) {
  const { items, listo, cambiarCantidad, quitar, vaciar, total, cantidadTotal } =
    useCarrito();

  if (!listo) {
    return (
      <p className="text-texto-secundario" aria-busy="true">
        Cargando tu carrito…
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-texto-secundario">Tu carrito está vacío.</p>
        <Link
          href="/productos"
          className="bg-acento rounded-lg px-5 py-3 font-semibold text-black transition-opacity hover:opacity-90"
        >
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {items.map((item, indice) => {
          const url = `/productos/${item.categoria}/${item.productoId}`;

          return (
            <li
              key={item.varianteId}
              className="bg-fondo-secundario flex flex-wrap items-start gap-4 rounded-xl p-4"
            >
              <Link
                href={url}
                className="bg-background relative aspect-square w-20 shrink-0 overflow-hidden rounded-lg"
              >
                <Image
                  loading={indice === 0 ? "eager" : "lazy"}
                  src={item.imagen}
                  alt={item.nombre}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </Link>

              <div className="flex min-w-40 flex-1 flex-col gap-1">
                <Link href={url} className="hover:text-acento font-semibold">
                  {item.nombre}
                </Link>
                <p className="text-texto-secundario text-sm">{item.etiqueta}</p>
                <p className="text-texto-secundario text-sm">
                  {formatearPrecio(item.precio)} c/u
                </p>

                <div className="mt-2 flex items-center gap-4">
                  <div className="border-texto-secundario flex items-center rounded-lg border">
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(item.varianteId, item.cantidad - 1)}
                      aria-label={`Quitar una unidad de ${item.nombre}`}
                      className="hover:text-acento px-3 py-1"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm">{item.cantidad}</span>
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(item.varianteId, item.cantidad + 1)}
                      disabled={item.cantidad >= item.stock}
                      aria-label={`Agregar una unidad de ${item.nombre}`}
                      className="hover:text-acento px-3 py-1 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => quitar(item.varianteId)}
                    className="text-error text-sm hover:underline"
                  >
                    Quitar
                  </button>
                </div>
              </div>

              <p className="ml-auto shrink-0 font-bold">
                {formatearPrecio(item.precio * item.cantidad)}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="bg-fondo-secundario flex flex-wrap items-center justify-between gap-4 rounded-xl p-4">
        <div>
          <p className="text-texto-secundario text-sm">
            {cantidadTotal} {cantidadTotal === 1 ? "producto" : "productos"}
          </p>
          <p className="text-2xl font-bold">
            Total: <span className="text-acento">{formatearPrecio(total)}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={vaciar}
            className="border-texto-secundario hover:text-error rounded-lg border px-4 py-2 text-sm"
          >
            Vaciar carrito
          </button>
        </div>
      </div>
      {conSesion ? (
        <BotonConfirmarPedido />
      ) : (
        <Link
          href="/login?siguiente=/carrito"
          className="bg-acento rounded-lg px-5 py-3 font-semibold text-black transition-opacity hover:opacity-90"
        >
          Inicia sesión para comprar
        </Link>
      )}
    </div>
  );
}