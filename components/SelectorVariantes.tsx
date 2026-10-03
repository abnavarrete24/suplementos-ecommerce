"use client";
import { useState } from "react";
import { formatearPrecio } from "../lib/formato";
import { useCarrito } from "@/lib/carrito";

interface Variante {
    id: string;
    sabor: string | null;
    tamano: string | null;
    precio: number;
    stock: number;
}

interface SelectorVariantesProps {
    producto: {
        id: string;
        nombre: string;
        imagen: string;
        categoria: string;
    };
    variantes: Variante[];
}

/** "Chocolate · 1 kg". Si la variante no tiene ni sabor ni tamaño, "Único". */
function etiquetaDe(v: Variante): string {
    return [v.sabor, v.tamano].filter(Boolean).join(" · ") || "Único";
}

export default function SelectorVariantes({
    producto,
    variantes,
}: SelectorVariantesProps) {

    const inicial = variantes.find((v) => v.stock > 0) ?? variantes[0]; //inicial — la variante que se muestra al abrir la página: la primera con stock. Si todas están agotadas, find devuelve undefined y el ?? cae en variantes[0].
    const [varianteId, setVarianteId] = useState(inicial.id); //useState(inicial.id) — el estado. Te devuelve un par: el valor actual (varianteId) y la función para cambiarlo (setVarianteId). Cuando la llamás, React vuelve a ejecutar el componente con el valor nuevo y el JSX se re-renderiza. Guardamos el id, no el objeto: un string es más fácil de comparar.
    const seleccionada = variantes.find((v) => v.id === varianteId) ?? inicial; //seleccionada — el objeto completo de la variante activa, derivado del id. Lo recalculamos en cada render en vez de guardarlo en un segundo useState; así nunca pueden quedar desincronizados.

    const { items, agregar } = useCarrito();
    const enCarrito = items.find((i) => i.varianteId === seleccionada.id)?.cantidad ?? 0;
    const sinStock = seleccionada.stock === 0;
    const tope = enCarrito >= seleccionada.stock;

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
                {variantes.map((v) => (
                    <button
                        key={v.id}
                        type="button"
                        onClick={() => setVarianteId(v.id)}
                        disabled={v.stock === 0}
                        className={`rounded-lg border px-3 py-2 text-sm disabled:opacity-40 ${v.id === varianteId
                            ? "border-acento text-acento"
                            : "border-texto-secundario"
                            }`}
                    >
                        {etiquetaDe(v)}
                    </button>
                ))}
            </div>

            <p className="text-acento text-2xl font-bold">
                {formatearPrecio(seleccionada.precio)}
            </p>
            <p className={`text-sm ${seleccionada.stock > 0 ? "text-exito" : "text-error"}`}>
                {seleccionada.stock > 0
                    ? `${seleccionada.stock} disponibles`
                    : "Sin stock"}
            </p>

            <button
                type="button"
                disabled={sinStock || tope}
                onClick={() =>
                    agregar({
                        varianteId: seleccionada.id,
                        productoId: producto.id,
                        nombre: producto.nombre,
                        imagen: producto.imagen,
                        categoria: producto.categoria,
                        etiqueta: etiquetaDe(seleccionada),
                        precio: seleccionada.precio,
                        stock: seleccionada.stock,
                    })
                }
                className="bg-acento mt-2 rounded-lg px-5 py-3 font-semibold text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
                {sinStock ? "Sin stock" : tope ? "Máximo en el carrito" : "Agregar al carrito"}
            </button>

            {enCarrito > 0 && (
                <p className="text-texto-secundario text-sm">
                    {enCarrito} en el carrito
                </p>
            )}

        </div>
    );

}