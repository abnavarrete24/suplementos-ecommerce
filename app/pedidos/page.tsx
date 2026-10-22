import type { Metadata } from "next";
import Link from "next/link";
import { formatearPrecio } from "@/lib/formato";
import { prisma } from "@/lib/prisma";
import { verificarSesion } from "@/lib/dal";

export const metadata: Metadata = {
    title: "Mis pedidos",
};

const formateadorFecha = new Intl.DateTimeFormat("es", {
    dateStyle: "long",
    timeStyle: "short",
});

export default async function PedidosPage() {
    const sesion = await verificarSesion();

    const pedidos = await prisma.pedido.findMany({
        where: { usuarioId: sesion.usuarioId },
        orderBy: { fecha: "desc" },
        select: {
            id: true,
            fecha: true,
            estado: true,
            total: true,
            _count: { select: { detalles: true } },
        },
    });

    return (
        <div className="mx-auto w-full max-w-3xl px-4 py-10">
            <h1 className="text-3xl font-bold">Mis pedidos</h1>
            {pedidos.length === 0 ? (
                <p className="text-texto-secundario mt-6">
                    Todavía no hiciste ningún pedido.{" "}
                    <Link href="/productos" className="text-acento hover:underline">
                        Ver productos
                    </Link>
                </p>
            ) : (
                <ul className="mt-6 flex flex-col gap-4">
                    {pedidos.map((pedido) => (
                        <li key={pedido.id}>
                            <Link
                                href={`/pedidos/${pedido.id}`}
                                className="bg-fondo-secundario flex flex-wrap items-center gap-4 rounded-xl p-4 transition-opacity hover:opacity-80"
                            >
                                <div className="min-w-40 flex-1">
                                    <p className="font-semibold">{formateadorFecha.format(pedido.fecha)}</p>
                                    <p className="text-texto-secundario text-sm">
                                        {pedido._count.detalles}{" "}
                                        {pedido._count.detalles === 1 ? "producto" : "productos"} ·{" "}
                                        <span className="capitalize">{pedido.estado}</span>
                                    </p>
                                </div>
                                <p className="text-acento font-bold">
                                    {formatearPrecio(Number(pedido.total))}
                                </p>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

