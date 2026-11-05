import type { Metadata } from "next";
import FormularioLogin from "@/components/FormularioLogin";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Iniciar sesión",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">){
    const { siguiente } = await searchParams;

    const destino = typeof siguiente === "string" ? siguiente : undefined;
    const hrefRegistro = destino ? `/registro?siguiente=${encodeURIComponent(destino)}` : "/registro";

    return (
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-10">
            <h1 className="text-3xl font-bold">Iniciar sesión</h1>
            <div className="mt-6 flex w-full justify-center">
                <FormularioLogin siguiente={destino}/>
            </div>
            <p className="text-texto-secundario mt-6 text-sm">
                ¿Necesitas registrarte?{" "}
                <Link href={hrefRegistro} className="text-acento hover:underline">
                    Registrese
                </Link>
            </p>
        </div>
    );
}