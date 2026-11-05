import type { Metadata } from "next";
import FormularioRegistro from "@/components/FormularioRegistro";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Crear cuenta",
};

export default async function RegistroPage({ searchParams }: PageProps<"/registro">) {
    const { siguiente } = await searchParams;
    const destino = typeof siguiente === "string" ? siguiente : undefined;
    const hrefLogin = destino ? `/login?siguiente=${encodeURIComponent(destino)}` : "/login";

    return (
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-10">
            <h1 className="text-3xl font-bold">Crear cuenta</h1>
            <div className="mt-6 flex w-full justify-center">
                <FormularioRegistro siguiente={destino} />
            </div>
            <p className="text-texto-secundario mt-6 text-sm">
                ¿Ya tienes cuenta?{" "}
                <Link href={hrefLogin} className="text-acento hover:underline">
                    Inicia sesión
                </Link>
            </p>
        </div>
    );
}
