"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { leerSesion } from "@/lib/sesion";

const MAX_LINEAS = 50;

export type LineaPedido = {
  varianteId: string;
  cantidad: number;
};

export type DireccionEnvio = {
  destinatario: string;
  telefono: string;
  calle: string;
  depto: string;
  comuna: string;
  region: string;
};

export type ResultadoPedido =
  | { ok: true; pedidoId: string }
  | { ok: false; error: string };

/** Error esperable, con un mensaje que sí se le puede mostrar al usuario. */
class ErrorDePedido extends Error { }

const MAX_CAMPO = 120;

/** Limpia la direccion que llego del cliente. Devuelve null si no sirve */

function limpiarDireccion(entrada: unknown) {
  if (typeof entrada !== "object" || entrada === null) {
    return null;
  }
    const d = entrada as Record<string, unknown>;

    // Lo que no sea string cuenta como vacio.
    const campo = (nombre: keyof DireccionEnvio) => {
      const valor = d[nombre];
      return typeof valor === "string" ? valor.trim() : "";
    };

    const direccion = {
      destinatario: campo("destinatario"),
      telefono: campo("telefono"),
      calle: campo("calle"),
      depto: campo("depto"),
      comuna: campo("comuna"),
      region: campo("region"),
    };

    const { depto, ...obligatorios } = direccion;
    if (Object.values(obligatorios).some((v) => v === "")) return null;
    if (Object.values(direccion).some((v) => v.length > MAX_CAMPO)) return null;

    // Depto vacío se guarda como null, no como "".
    return { ...direccion, depto: depto === "" ? null : depto };
}

export async function crearPedido(
  lineas: LineaPedido[],
  direccion: DireccionEnvio,
): Promise<ResultadoPedido> {
  // 1) Validar la forma de lo que llegó: esto es un endpoint POST público.
  if (!Array.isArray(lineas) || lineas.length === 0) {
    return { ok: false, error: "El carrito está vacío." };
  }
  if (lineas.length > MAX_LINEAS) {
    return { ok: false, error: "El pedido tiene demasiados productos." };
  }

  const cantidades = new Map<string, number>();

  for (const linea of lineas) {
    if (typeof linea?.varianteId !== "string" || linea.varianteId === "") {
      return { ok: false, error: "Pedido inválido." };
    }
    if (!Number.isInteger(linea.cantidad) || linea.cantidad < 1) {
      return { ok: false, error: "Pedido inválido." };
    }
    // Si llega la misma variante repetida, se suman las cantidades.
    const previa = cantidades.get(linea.varianteId) ?? 0;
    cantidades.set(linea.varianteId, previa + linea.cantidad);
  }

  const envio = limpiarDireccion(direccion);
  if (!envio){
    return { ok: false, error: "Dirección de envío inválida." };
  }

  const sesion = await leerSesion();

  if (!sesion) {
    return { ok: false, error: "Inicia sesión para confirmar el pedido." };
  }

  // La cookie puede ser válida y el usuario ya no existir (p. ej. si se borró).
  const usuario = await prisma.usuario.findUnique({
    where: { id: sesion.usuarioId },
    select: { id: true },
  });
  if (!usuario) {
    return { ok: false, error: "Tu sesión ya no es válida. Vuelve a iniciar sesión." };
  }

  let pedidoId: string;

  try {
    pedidoId = await prisma.$transaction(async (tx) => {
      const variantes = await tx.variante.findMany({
        where: { id: { in: [...cantidades.keys()] }, producto: { activo: true } },
        orderBy: { id: "asc" },
        select: {
          id: true,
          precio: true,
          producto: { select: { nombre: true } },
        },
      });

      if (variantes.length !== cantidades.size) {
        throw new ErrorDePedido("Alguno de los productos ya no está disponible.");
      }

      let total = new Prisma.Decimal(0);
      const detalles: {
        varianteId: string;
        cantidad: number;
        precioUnitario: Prisma.Decimal;
      }[] = [];

      for (const variante of variantes) {
        const cantidad = cantidades.get(variante.id)!;

        // Descuento condicional: el WHERE exige que el stock alcance, así que
        // la comprobación y el descuento son un solo UPDATE atómico.
        const { count } = await tx.variante.updateMany({
          where: { id: variante.id, stock: { gte: cantidad } },
          data: { stock: { decrement: cantidad } },
        });

        if (count === 0) {
          throw new ErrorDePedido(
            `No queda stock suficiente de ${variante.producto.nombre}.`,
          );
        }

        total = total.add(variante.precio.mul(cantidad));
        detalles.push({
          varianteId: variante.id,
          cantidad,
          precioUnitario: variante.precio,
        });
      }

      const pedido = await tx.pedido.create({
        data: {
          usuarioId: usuario.id,
          total,
          ...envio,
          detalles: { createMany: { data: detalles } },
        },
        select: { id: true },
      });

      return pedido.id;
    });
  } catch (e) {
    if (e instanceof ErrorDePedido) {
      return { ok: false, error: e.message };
    }

    console.error("crearPedido:", e);
    return { ok: false, error: "No pudimos procesar tu pedido. Intentá de nuevo." };
  }

  // Fuera del try: el pedido ya existe, y un fallo acá no lo invalida.
  revalidatePath("/productos");
  return { ok: true, pedidoId };
}