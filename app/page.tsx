import Link from "next/link";

import { categorias } from "@/lib/categorias";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16">
      <section>
        <h1 className="text-4xl font-bold md:text-5xl">
          Suplementación con respaldo, sin humo
        </h1>
        <p className="text-texto-secundario mt-4 max-w-xl">
          Proteínas, creatinas, preentrenos y vitaminas seleccionados por
          objetivo. Stock real y precios por variante.
        </p>
        <Link
          href="/productos/proteina"
          className="bg-acento text-background mt-8 inline-block rounded-full px-6 py-3 font-semibold"
        >
          Ver catálogo
        </Link>
      </section>

      <section className="mt-16">
        <h2 className="mb-6 text-2xl font-bold">Categorías</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(categorias).map(([slug, { nombre, descripcion }]) => (
            <Link
              key={slug}
              href={`/productos/${slug}`}
              className="bg-fondo-secundario block rounded-xl p-5 transition-colors hover:bg-white/5"
            >
              <h3 className="font-semibold">{nombre}</h3>
              <p className="text-texto-secundario mt-1 text-sm">{descripcion}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
