"use client";
import { useState } from "react";
import { formatearPrecio } from "../lib/formato";

interface Variante {
    id: string;
    sabor: string | null;
    tamano: string | null;
    precio: number;
    stock: number;
}

interface SelectorVariantesProps {
    variantes: Variante[];
}

export default function SelectorVariantes({
    variantes,
}: SelectorVariantesProps) {

    const inicial = variantes.find((v) => v.stock > 0) ?? variantes[0]; //inicial — la variante que se muestra al abrir la página: la primera con stock. Si todas están agotadas, find devuelve undefined y el ?? cae en variantes[0].
    const [varianteId, setVarianteId] = useState(inicial.id); //useState(inicial.id) — el estado. Te devuelve un par: el valor actual (varianteId) y la función para cambiarlo (setVarianteId). Cuando la llamás, React vuelve a ejecutar el componente con el valor nuevo y el JSX se re-renderiza. Guardamos el id, no el objeto: un string es más fácil de comparar.
    const seleccionada = variantes.find((v) => v.id === varianteId) ?? inicial; //seleccionada — el objeto completo de la variante activa, derivado del id. Lo recalculamos en cada render en vez de guardarlo en un segundo useState; así nunca pueden quedar desincronizados.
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
                        {[v.sabor, v.tamano].filter(Boolean).join(" · ")}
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

        </div>
    );

}