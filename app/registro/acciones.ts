"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { crearSesion } from "@/lib/sesion";
import { rutaSegura } from "@/lib/redireccion";

export type EstadoRegistro = { error: string } | undefined;

const MIN_CONTRASENA = 8;

export async function registrarse(
    _estado: EstadoRegistro,
    formData: FormData,
): Promise<EstadoRegistro> {
    const nombre = formData.get("nombre");
    const correo = formData.get("correo");
    const contrasena = formData.get("contrasena");

    if (typeof nombre !== "string" || typeof correo !== "string" || typeof contrasena !== "string")
    {
        return { error: "Formulario inválido."};
    }

    const correoLimpio = correo.trim().toLowerCase();

    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)){
        return { error: "Ingresa un correo válido."};
    }

    const nombreLimpio = nombre.trim();

    if (!nombreLimpio) {
        return { error: "Ingresa tu nombre." };
    }

    if (contrasena.length < MIN_CONTRASENA) {
        return { error: `La contraseña debe tener como mínimo ${MIN_CONTRASENA} caracteres.`};
    }

    const hash = await bcrypt.hash(contrasena, 10);
    let usuario;
    try{
        usuario = await prisma.usuario.create({
            data: { nombre: nombreLimpio, correo: correoLimpio, contrasena: hash},
            select: { id: true, rol: true},
        });
    } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002"){
            return { error: "Ya existe una cuenta con ese correo."};
        }
        throw e;
    }

    await crearSesion({ usuarioId: usuario.id, rol: usuario.rol});
    redirect(rutaSegura(formData.get("siguiente")));

}