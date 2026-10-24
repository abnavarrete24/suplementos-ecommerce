import type { Metadata } from "next";
import ListaCarrito from "@/components/ListaCarrito";
import { leerSesion } from "@/lib/sesion";

export const metadata: Metadata = {
    title: "Carrito",
};

export default async function CarritoPage(){
    const sesion = await leerSesion();

    return (
        <div className="mx-auto w-full max-w-4xl px-4 py-10">
            <h1 className="text-3xl font-bold">Tu Carrito</h1>
            <div className="mt-6">
                <ListaCarrito conSesion={sesion !== null} />
            </div>
        </div>
    );
}