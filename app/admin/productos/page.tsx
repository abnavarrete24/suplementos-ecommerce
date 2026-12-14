import type { Metadata } from "next";
import Link from "next/link";
import { verificarAdmin } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { categorias, esCategoriaValida } from "@/lib/categorias";
import { objetivos, esObjetivoValido } from "@/lib/objetivos";
import { precioDesde } from "@/lib/productos";
import { formatearPrecio } from "@/lib/formato";

export const metadata: Metadata = {
    title: "Productos · Administración",
};

export default async function AdminProductosPage() {
    await verificarAdmin();

    const productos = await prisma.producto.findMany({
        orderBy: [{ categoria: "asc" }, { nombre: "asc" }],
        select: {
            id: true,
            nombre: true,
            categoria: true,
            objetivos: true,
            precioBase: true,
            variantes: { select: { precio: true, stock: true } },
        },
    });

    return (
        <div className="mx-auto w-full max-w-6xl px-4 py-10">
            <Link href="/admin" className="text-texto-secundario hover:text-acento text-sm">
                ← Panel
            </Link>

            <div className="mt-1 flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-3xl font-bold">Productos</h1>
                <Link
                    href="/admin/productos/nuevo"
                    className="bg-acento rounded-lg px-5 py-3 font-semibold text-black transition-opacity hover:opacity-90"
                >
                    Nuevo producto
                </Link>
            </div>

            <div className="mt-8 overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="text-texto-secundario border-texto-secundario border-b">
                        <tr>
                            <th className="py-2 pr-4 font-normal">Producto</th>
                            <th className="py-2 pr-4 font-normal">Categoría</th>
                            <th className="py-2 pr-4 font-normal">Objetivos</th>
                            <th className="py-2 pr-4 text-right font-normal">Variantes</th>
                            <th className="py-2 pr-4 text-right font-normal">Stock</th>
                            <th className="py-2 pr-4 text-right font-normal">Desde</th>
                            <th className="py-2" />
                        </tr>
                    </thead>
                    <tbody>
                        {productos.map((p) => {
                            const stock = p.variantes.reduce((suma, v) => suma + v.stock, 0);
                            const categoria = esCategoriaValida(p.categoria)
                                ? categorias[p.categoria].nombre
                                : p.categoria;
                            const nombresObjetivos = p.objetivos
                                .map((o) => (esObjetivoValido(o) ? objetivos[o].nombre : o))
                                .join(", ");

                            return (
                                <tr key={p.id} className="border-fondo-secundario border-b">
                                    <td className="py-3 pr-4 font-semibold">{p.nombre}</td>
                                    <td className="py-3 pr-4">{categoria}</td>
                                    <td className="text-texto-secundario py-3 pr-4">{nombresObjetivos || "—"}</td>
                                    <td className="py-3 pr-4 text-right">{p.variantes.length}</td>
                                    <td className={`py-3 pr-4 text-right ${stock === 0 ? "text-error font-semibold" : ""}`}>
                                        {stock}
                                    </td>
                                    <td className="py-3 pr-4 text-right">{formatearPrecio(precioDesde(p))}</td>
                                    <td className="py-3 text-right">
                                        <Link href={`/admin/productos/${p.id}`} className="text-acento hover:underline">
                                            Editar
                                        </Link>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}