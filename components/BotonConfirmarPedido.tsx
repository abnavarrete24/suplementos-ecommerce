"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import { crearPedido, type DireccionEnvio } from "@/app/carrito/acciones";
import { useCarrito } from "@/lib/carrito";

export default function BotonConfirmarPedido(){
    const { items, vaciar } = useCarrito();
    const router = useRouter();
    const [enCurso, iniciar] = useTransition();
    const [error, setError] = useState<string | null>(null);

    function confirmar(e: SubmitEvent<HTMLFormElement>){
        e.preventDefault();
        setError(null);

        const datos = new FormData(e.currentTarget);
        const texto = (nombre: keyof DireccionEnvio) =>
            String(datos.get(nombre) ?? "");

        const direccion: DireccionEnvio = {
            destinatario: texto("destinatario"),
            telefono: texto("telefono"),
            calle: texto("calle"),
            depto: texto("depto"),
            comuna: texto("comuna"),
            region: texto("region"),
        }

        iniciar(async ()=> {
            //Solo varianteId y cantidad: los precios los pone el servidor.
            const resultado = await crearPedido(
                items.map((i) => ({ varianteId: i.varianteId, cantidad: i.cantidad})),
                direccion,
            );

            if (!resultado.ok){
                setError(resultado.error);
                return;
            }

            vaciar();
            router.push(`/pedidos/${resultado.pedidoId}?nuevo=1`);
        });
    }
    return (
        <form onSubmit={confirmar} className="flex w-full flex-col gap-3">

            <label className="flex flex-col gap-1 text-sm">
                Nombre de quien recibe el pedido
                <input
                    name="destinatario"
                    required
                    autoComplete="name"
                    className="bg-background rounded-lg border border-texto-secundario px-3 py-2"
                />
            </label>

            <label className="flex flex-col gap-1 text-sm">
                Teléfono
                <input
                    name="telefono"
                    type="tel"
                    required
                    autoComplete="tel"
                    className="bg-background rounded-lg border border-texto-secundario px-3 py-2"
                />
            </label>

            <label className="flex flex-col gap-1 text-sm">
                Calle y número
                <input
                    name="calle"
                    required
                    autoComplete="address-line1"
                    className="bg-background rounded-lg border border-texto-secundario px-3 py-2"
                />
            </label>

            <label className="flex flex-col gap-1 text-sm">
                Depto / oficina (opcional)
                <input
                    name="depto"
                    autoComplete="address-line2"
                    className="bg-background rounded-lg border border-texto-secundario px-3 py-2"
                />
            </label>

            <label className="flex flex-col gap-1 text-sm">
                Comuna
                <input
                    name="comuna"
                    required
                    autoComplete="address-level2"
                    className="bg-background rounded-lg border border-texto-secundario px-3 py-2"
                />
            </label>

            <label className="flex flex-col gap-1 text-sm">
                Región
                <input
                    name="region"
                    required
                    autoComplete="address-level1"
                    className="bg-background rounded-lg border border-texto-secundario px-3 py-2"
                />
            </label>

            <button
                type="submit"
                disabled={enCurso || items.length === 0}
                className="bg-acento rounded-lg px-5 py-3 font-semibold text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
                {enCurso ? "Procesando…" : "Confirmar pedido"}
            </button>

            {error && (
                <p className="text-error max-w-xs text-right text-sm" role="alert">
                    {error}
                </p>
            )}
        </form>
    );
}
