"use client";
import { useState, useTransition, type SubmitEvent } from "react";
import { crearProducto } from "@/app/admin/productos/acciones";
import { categorias } from "@/lib/categorias";
import { objetivos } from "@/lib/objetivos";

const claseCampo =
    "bg-background border-texto-secundario rounded-lg border px-3 py-2";

export default function FormularioProducto() {
    const [enCurso, iniciar] = useTransition();
    const [error, setError] = useState<string | null>(null);

    // Cada fila de variante tiene un id propio para usarlo como key.
    const [filas, setFilas] = useState<number[]>([0]);

    function agregarFila() {
        setFilas((actuales) => [...actuales, Math.max(...actuales) + 1]);
    }

    function quitarFila(id: number) {
        setFilas((actuales) => actuales.filter((fila) => fila !== id));
    }

    function guardar(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        const datos = new FormData(e.currentTarget);

        iniciar(async () => {
            const resultado = await crearProducto(datos);
            // Si se guardó, crearProducto redirige al listado y no se llega a esta línea.
            setError(resultado.error);
        });
    }

    return (
        <form onSubmit={guardar} className="mt-8 flex flex-col gap-5">
            <label className="flex flex-col gap-1 text-sm">
                Nombre
                <input name="nombre" required maxLength={120} className={claseCampo} />
            </label>

            <label className="flex flex-col gap-1 text-sm">
                Descripción
                <textarea name="descripcion" required maxLength={2000} rows={4} className={claseCampo} />
            </label>

            <div className="grid gap-5 md:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                    Categoría
                    <select name="categoria" required defaultValue="" className={claseCampo}>
                        <option value="" disabled>
                            Elige una categoría
                        </option>
                        {Object.entries(categorias).map(([slug, info]) => (
                            <option key={slug} value={slug}>
                                {info.nombre}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="flex flex-col gap-1 text-sm">
                    Precio base
                    <input name="precioBase" required inputMode="decimal" placeholder="49.90" className={claseCampo} />
                </label>
            </div>

            <fieldset className="flex flex-col gap-2 text-sm">
                <legend className="mb-1">Objetivos</legend>
                <div className="flex flex-wrap gap-4">
                    {Object.entries(objetivos).map(([slug, info]) => (
                        <label key={slug} className="flex items-center gap-2">
                            <input type="checkbox" name="objetivos" value={slug} className="accent-acento" />
                            {info.nombre}
                        </label>
                    ))}
                </div>
            </fieldset>

            <fieldset className="flex flex-col gap-3 text-sm">
                <legend className="mb-1">Variantes</legend>

                {filas.map((id, i) => (
                    <div
                        key={id}
                        className="bg-fondo-secundario grid grid-cols-2 items-end gap-3 rounded-xl p-3 md:grid-cols-[1fr_1fr_7rem_6rem_auto]"
                    >
                        <label className="flex flex-col gap-1">
                            Sabor
                            <input name="sabor" maxLength={120} placeholder="Chocolate" className={claseCampo} />
                        </label>
                        <label className="flex flex-col gap-1">
                            Tamaño
                            <input name="tamano" maxLength={120} placeholder="2 lb" className={claseCampo} />
                        </label>
                        <label className="flex flex-col gap-1">
                            Precio
                            <input name="precio" required inputMode="decimal" placeholder="49.90" className={claseCampo} />
                        </label>
                        <label className="flex flex-col gap-1">
                            Stock
                            <input name="stock" required inputMode="numeric" placeholder="10" className={claseCampo} />
                        </label>
                        <button
                            type="button"
                            onClick={() => quitarFila(id)}
                            disabled={filas.length === 1}
                            aria-label={`Quitar variante ${i + 1}`}
                            className="text-error py-2 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Quitar
                        </button>
                    </div>
                ))}

                <button
                    type="button"
                    onClick={agregarFila}
                    disabled={filas.length >= 30}
                    className="border-texto-secundario hover:text-acento self-start rounded-lg border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    + Agregar variante
                </button>
            </fieldset>

            <label className="flex flex-col gap-1 text-sm">
                Imagen (ruta dentro de public/)
                <input name="imagen" required maxLength={120} placeholder="/productos/nombre.svg" className={claseCampo} />
            </label>

            <label className="flex flex-col gap-1 text-sm">
                Información nutricional (opcional)
                <textarea name="infoNutricional" maxLength={2000} rows={3} className={claseCampo} />
            </label>

            {error && (
                <p className="text-error text-sm" role="alert">
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={enCurso}
                className="bg-acento self-start rounded-lg px-5 py-3 font-semibold text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
                {enCurso ? "Guardando…" : "Crear producto"}
            </button>
        </form>
    );
}