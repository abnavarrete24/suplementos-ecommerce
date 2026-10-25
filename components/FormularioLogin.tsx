"use client";
import { useActionState } from "react";
import { iniciarSesion } from "@/app/login/acciones";

export default function FormularioLogin({ siguiente }: { siguiente?: string }) {
    const [estado, accion, enCurso] = useActionState(iniciarSesion, undefined);
    return (
        <form action={accion} className="flex w-full max-w-sm flex-col gap-4">            
            <input type="hidden" name="siguiente" value={siguiente ?? ""}/>
            <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Correo</span>
                <input
                    type="email"
                    name="correo"
                    required
                    autoComplete="email"
                    className="rounded-lg border px-3 py-2"
                />
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Contraseña</span>
                <input
                    type="password"
                    name="contrasena"
                    required
                    autoComplete="current-password"
                    className="rounded-lg border px-3 py-2"
                />
            </label>

            {estado?.error && (
                <p className="text-error text-sm" role="alert">
                    {estado.error}
                </p>
            )}

            <button
                type="submit"
                disabled={enCurso}
                className="bg-acento rounded-lg px-5 py-3 font-semibold text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
                {enCurso ? "Ingresando…" : "Ingresar"}
            </button>
        </form>
    );
}