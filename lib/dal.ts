import "server-only";
import { cache } from "react";
import { redirect, notFound } from "next/navigation";
import { leerSesion } from "@/lib/sesion";
import { prisma } from "@/lib/prisma";

/**
 * Devuelve la sesión del usuario logueado, o redirige a /login si no hay ninguna.
 * Envuelta en cache() para leer y verificar la cookie una sola vez por petición.
 */
export const verificarSesion = cache(async () => {
    const sesion = await leerSesion();
    if (!sesion) redirect("/login");
    return sesion;
});

/**
 * Trae de la base los datos públicos del usuario logueado (nunca la contraseña).
 * Devuelve null si la cookie es válida pero el usuario ya no existe.
 */
export const obtenerUsuario = cache(async () => {
    const sesion = await verificarSesion();
    const usuario = await prisma.usuario.findUnique({
        where: { id: sesion.usuarioId },
        select: { id: true, nombre: true, correo: true, rol: true },        
    });
    return usuario;
});

/**
 * Devuelve el usuario si es administrador. Sin sesión redirige a /login,
 * y a cualquier otro usuario le responde 404.
 * El rol se lee de la base, no de la cookie.
 */
export const verificarAdmin = cache(async () => {
    const usuario = await obtenerUsuario();
    if (usuario?.rol !== "administrador") notFound();
    return usuario;
});