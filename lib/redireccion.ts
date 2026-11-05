/** Solo acepta rutas internas; cualquier otra cosa vuelve al inicio. */
export function rutaSegura(valor: FormDataEntryValue | null): string {
    if (typeof valor !== "string") return "/";
    if (!valor.startsWith("/")) return "/";
    if (valor.startsWith("//") || valor.startsWith("/\\")) return "/";
    return valor;
}

