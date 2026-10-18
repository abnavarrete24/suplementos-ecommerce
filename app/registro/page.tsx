import type { Metadata } from "next";
import FormularioRegistro from "@/components/FormularioRegistro";

export const metadata: Metadata = {
    title: "Crear cuenta",
};

export default function RegistroPage(){
    return (
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-10">
            <h1 className="text-3xl font-bold">Crear cuenta</h1>
            <div className="mt-6 flex w-full justify-center">
                <FormularioRegistro/>
            </div>
        </div>
    );
}