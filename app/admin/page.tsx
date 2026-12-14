import type { Metadata } from "next";
import Link from "next/link";
import { verificarAdmin } from "@/lib/dal";

export const metadata: Metadata = {
    title: "Panel de administración",
};

const secciones = [
    { href: "/admin/productos", nombre: "Productos", descripcion: "Crear, editar y dar de baja productos y variantes." },
    { href: "/admin/pedidos", nombre: "Pedidos", descripcion: "Ver todos los pedidos y actualizar su estado." },
    { href: "/admin/usuarios", nombre: "Usuarios", descripcion: "Clientes registrados y sus pedidos." },
];

export default async function AdminPage() {
    const admin = await verificarAdmin();

    return (
        <div className="mx-auto w-full max-w-6xl px-4 py-10">
            <h1 className="text-3xl font-bold">Panel de administración</h1>
            <p className="text-texto-secundario mt-2">Hola, {admin.nombre}.</p>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
                {secciones.map((s) => (
                    <Link
                        key={s.href}
                        href={s.href}
                        className="bg-fondo-secundario hover:border-acento rounded-xl border border-transparent p-6 transition-colors"
                    >
                        <h2 className="text-xl font-bold">{s.nombre}</h2>
                        <p className="text-texto-secundario mt-2 text-sm">{s.descripcion}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
}