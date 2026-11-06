"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { crearPedido } from "@/app/carrito/acciones";
import { useCarrito } from "@/lib/carrito";

export default function BotonConfirmarPedido(){
    const { items, vaciar } = useCarrito();
    const router = useRouter();
    const [enCurso, iniciar] = useTransition();
    const [error, setError] = useState<string | null>(null);

    function confirmar(){
        setError(null);

        iniciar(async ()=> {
            //Solo varianteId y cantidad: los precios los pone el servidor.
            const resultado = await crearPedido(
                items.map((i) => ({ varianteId: i.varianteId, cantidad: i.cantidad})),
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
        <div className="flex flex-col items-end gap-2">
            <button
                type="button"
                onClick={confirmar}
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
        </div>
    );
}
