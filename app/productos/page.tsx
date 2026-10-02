import { Metadata } from "next";
import Link from "next/link";

import ProductCard from "@/components/ProductCard";
import { categorias } from "@/lib/categorias";
import { prisma } from "@/lib/prisma";
import { estaAgotado, precioDesde } from "@/lib/productos";

//Exportación de la metadata. Como es una página estática (sin params), no hace falta generateMetadata: alcanza con un objeto:

export const metadata: Metadata = {
    title: "Catálogo",
    description: "Todos los productos de la tienda.",
};

export default async function ProductosPage() {
    const productos = await prisma.producto.findMany({
        orderBy: [{ categoria: "asc" }, { nombre: "asc" }],
        include: { variantes: { select: { precio: true, stock: true } } },
    });

    return (
        <div className="mx-auto w-full max-w-6xl px-4 py-10">
            <h1 className="text-3xl font-bold">Catálogo</h1>

            {Object.entries(categorias).map(([slug, info]) => {
                const delGrupo = productos.filter((p) => p.categoria === slug);

                if (delGrupo.length === 0) {
                    return null;
                }

                return (
                    <section key={slug} className="mt-10">
                        <div className="mb-4 flex items-baseline justify-between">
                            <h2 className="text-2xl font-bold">{info.nombre}</h2>
                            <Link
                                href={`/productos/${slug}`}
                                className="text-texto-secundario hover:text-acento text-sm"
                            >
                                Ver todo →
                            </Link>
                        </div>

                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            {delGrupo.map((producto) => (
                                <ProductCard
                                    key={producto.id}
                                    id={producto.id}
                                    categoria={slug}
                                    nombre={producto.nombre}
                                    precio={precioDesde(producto)}
                                    imagen={producto.imagen}
                                    variantes={producto.variantes.length}
                                    agotado={estaAgotado(producto)}
                                />
                            ))}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
