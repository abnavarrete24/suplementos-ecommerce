import type { Metadata } from "next";
import Link from "next/link";
import { verificarAdmin } from "@/lib/dal";
import FormularioProducto from "@/components/FormularioProducto";

export const metadata: Metadata = {
    title: "Nuevo producto · Administración",
};

export default async function NuevoProductoPage() {
    await verificarAdmin();

    return (
        <div className="mx-auto w-full max-w-3xl px-4 py-10">
            <Link href="/admin/productos" className="text-texto-secundario hover:text-acento text-sm">
                ← Productos
            </Link>
            <h1 className="mt-1 text-3xl font-bold">Nuevo producto</h1>

            <FormularioProducto />
        </div>
    );
}