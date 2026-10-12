import { cerrarSesion } from "@/app/login/acciones";

export default function BotonCerrarSesion() {
    return (
        <form action={cerrarSesion}>
            <button
                type="submit"
                className="text-texto-secundario hover:text-acento text-sm transition-colors"
            >
                Cerrar sesión
            </button>
        </form>
    );
}