import Image from "next/image";
import Link from "next/link";
import { formatearPrecio } from "../lib/formato";

interface ProductCardProps {
  id: string;
  nombre: string;
  precio: number;
  imagen: string;
  variantes?: number;
  agotado?: boolean;
  categoria: string;
}

export default function ProductCard({
  id,
  categoria,
  nombre,
  precio,
  imagen,
  variantes = 0,
  agotado = false,
}: ProductCardProps) {
  return (
    <Link href={`/productos/${categoria}/${id}`} className="block">
      <article className="group flex flex-col overflow-hidden rounded-xl bg-fondo-secundario">
        <div className="relative aspect-square">
          <Image
            src={imagen}
            alt={nombre}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {agotado && (
            <span className="bg-error absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold">
              Sin stock
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-4">
          <h3 className="leading-tight font-semibold">{nombre}</h3>
          {variantes > 0 && (
            <p className="text-texto-secundario text-sm">
              {variantes === 1 ? "1 variante" : `${variantes} variantes`}
            </p>
          )}
          <p className="text-acento mt-auto pt-3 text-lg font-bold">
            {variantes > 1 && (
              <span className="text-texto-secundario mr-1 text-sm font-normal">
                desde
              </span>
            )}
            {formatearPrecio(precio)}
          </p>
        </div>
      </article>
    </Link>
  );
}
