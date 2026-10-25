"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { borrarSesion, crearSesion } from "@/lib/sesion";

export type EstadoLogin = { error: string } | undefined;

/** Solo acepta rutas internas; cualquier otra cosa vuelve al inicio. */
function rutaSegura(valor: FormDataEntryValue | null): string {
    if (typeof valor !== "string") return "/";
    if (!valor.startsWith("/")) return "/";
    if (valor.startsWith("//") || valor.startsWith("/\\")) return "/";
    return valor;
}

export async function iniciarSesion(
    _estado: EstadoLogin,
    formData: FormData,
): Promise<EstadoLogin> {
    const correo = formData.get("correo");
    const contrasena = formData.get("contrasena");

    if (typeof correo !== "string" || typeof contrasena !== "string" || !correo || !contrasena) {
        return { error: "Completa el correo y la contraseña." };
    }

    const usuario = await prisma.usuario.findUnique({
        where: { correo: correo.trim().toLowerCase() },
        select: { id: true, rol: true, contrasena: true },
    });

    const valida = usuario !== null && (await bcrypt.compare(contrasena, usuario.contrasena));

    if (!valida) {
        return { error: "Correo o contraseña incorrectos." };
    }

    await crearSesion({ usuarioId: usuario.id, rol: usuario.rol });
     redirect(rutaSegura(formData.get("siguiente")));
}

export async function cerrarSesion() {
    await borrarSesion();
    redirect("/login");
}

