import type { Metadata } from "next";
import FormularioLogin from "@/components/FormularioLogin";

export const metadata: Metadata = {
    title: "Iniciar sesión",
};

export default function LoginPage(){
    return (
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-10">
            <h1 className="text-3xl font-bold">Iniciar sesión</h1>
            <div className="mt-6 flex w-full justify-center">
                <FormularioLogin/>
            </div>
        </div>
    );
}