import Link from "next/link";
import { leerSesion } from "@/lib/sesion";
import { obtenerUsuario } from "@/lib/dal";
import BotonCerrarSesion from "./BotonCerrarSesion";

export default async function MenuUsuario() {
    const sesion = await leerSesion();

    if (!sesion){
        return (
            <Link
                href="/login"
                className="text-texto-secundario hover:text-acento text-sm transition-colors"
            >
                Ingresar
            </Link>
        );
    }

    const usuario = await obtenerUsuario();

    return (
        <div className="flex items-center gap-3 text-sm">
            <span>Hola, {usuario?.nombre ?? "cliente"}</span>
            <Link href="/pedidos" className="text-texto-secundario hover:text-acento transition-colors">
                Mis pedidos
            </Link>
            <BotonCerrarSesion />
        </div>
    );
}