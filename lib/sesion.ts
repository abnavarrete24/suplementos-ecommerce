import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const secreto = process.env.SESSION_SECRET;
if (!secreto) throw new Error("Falta SESSION_SECRET en el entorno.");

const clave = new TextEncoder().encode(secreto);
const NOMBRE_COOKIE = "sesion";
const DURACION_DIAS = 7;

export type Sesion = { usuarioId: string; rol: string };

async function firmar(sesion: Sesion): Promise<string> {
    return new SignJWT({ ...sesion })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(`${DURACION_DIAS}d`)
        .sign(clave);
}

async function verificar(token: string | undefined): Promise<Sesion | null> {
    if (!token) return null;

    try {
        const { payload } = await jwtVerify(token, clave, { algorithms: ["HS256"] });

        if (typeof payload.usuarioId !== "string" || typeof payload.rol !== "string") {
            return null;
        }

        return { usuarioId: payload.usuarioId, rol: payload.rol };
    } catch {
        return null;
    }
}

export async function crearSesion(sesion: Sesion){
    const vence = new Date(Date.now() + DURACION_DIAS * 24 * 60 * 60 *1000);
    const token = await firmar(sesion);
    const almacen = await cookies();

    almacen.set(NOMBRE_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        expires: vence,
        path: "/",
    });
}

export async function leerSesion(): Promise<Sesion | null>{
    const token = (await cookies()).get(NOMBRE_COOKIE)?.value;
    return verificar(token);
}

export async function borrarSesion(){
    (await cookies()).delete(NOMBRE_COOKIE);    
}