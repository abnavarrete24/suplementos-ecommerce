import type { Metadata } from "next";
import ListaCarrito from "@/components/ListaCarrito";

export const metadata: Metadata = {
    title: "Carrito",
};

export default function CarritoPage(){
    return (
        <div className="mx-auto w-full max-w-4xl px-4 py-10">
            <h1 className="text-3xl font-bold">Tu Carrito</h1>
            <div className="mt-6">
                <ListaCarrito />
            </div>
        </div>
    );
}