"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { verificarAdmin } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { esCategoriaValida, type CategoriaSlug } from "@/lib/categorias";
import { esObjetivoValido, type ObjetivoSlug } from "@/lib/objetivos";

export type ResultadoProducto = { ok: false; error: string };

const MAX_TEXTO = 120;
const MAX_DESCRIPCION = 2000;
const MAX_VARIANTES = 30;
/** Un entero de 0 a 999999. */
const STOCK = /^\d{1,6}$/;
/** Hasta 8 dígitos enteros y 2 decimales, con punto o con coma: "49.90", "49,9", "15". */
const PRECIO = /^\d{1,8}([.,]\d{1,2})?$/;
/** Ruta local como /productos/omega-3-ultra.svg: carpetas y nombre con letras, números, - y _. */
const IMAGEN = /^(\/[\w-]+)+\.(svg|png|jpe?g|webp)$/;

/** Lo que no sea string (un archivo, o nada) cuenta como texto vacío. */
function comoTexto(valor: FormDataEntryValue | null | undefined): string {
  return typeof valor === "string" ? valor.replace(/\r\n/g, "\n").trim() : "";
}

/** "49,90" o "49.90" → "49.90"; null si no es un precio válido o es cero. */
function comoPrecio(valor: string): string | null {
  if (!PRECIO.test(valor)) return null;
  const normalizado = valor.replace(",", ".");
  return Number(normalizado) > 0 ? normalizado : null;
}

type DatosProducto = {
  nombre: string;
  descripcion: string;
  categoria: CategoriaSlug;
  objetivos: ObjetivoSlug[];
  imagen: string;
  precioBase: string;
  infoNutricional: string | null;
};

type DatosVariante = { sabor: string | null; tamano: string | null; precio: string; stock: number };

/** O el formulario completo y válido, o el primer error encontrado. */
type Lectura = { ok: true; producto: DatosProducto; variantes: DatosVariante[] } | ResultadoProducto;
/** Lee y valida los campos del formulario de producto (crear y editar). */
function leerFormulario(datos: FormData): Lectura {
  // 1) Datos del producto
  const nombre = comoTexto(datos.get("nombre"));
  const descripcion = comoTexto(datos.get("descripcion"));
  const categoria = comoTexto(datos.get("categoria"));
  const imagen = comoTexto(datos.get("imagen"));
  const precioBase = comoPrecio(comoTexto(datos.get("precioBase")));
  const infoNutricional = comoTexto(datos.get("infoNutricional"));
  const objetivos = [...new Set(datos.getAll("objetivos").filter(esObjetivoValido))];

  if (!nombre || nombre.length > MAX_TEXTO) {
    return { ok: false, error: "El nombre es obligatorio (máximo 120 caracteres)." };
  }
  if (!descripcion || descripcion.length > MAX_DESCRIPCION) {
    return { ok: false, error: "La descripción es obligatoria (máximo 2000 caracteres)." };
  }
  if (!esCategoriaValida(categoria)) {
    return { ok: false, error: "Elige una categoría." };
  }
  if (!IMAGEN.test(imagen) || imagen.length > MAX_TEXTO) {
    return { ok: false, error: "La imagen debe ser una ruta como /productos/nombre.svg." };
  }
  if (!precioBase) {
    return { ok: false, error: "El precio base debe ser un número mayor que 0, con hasta 2 decimales." };
  }
  if (infoNutricional.length > MAX_DESCRIPCION) {
    return { ok: false, error: "La información nutricional es demasiado larga." };
  }

  // 2) Variantes: cada fila manda sus 4 campos con el mismo name, en el mismo orden.
  const sabores = datos.getAll("sabor");
  const tamanos = datos.getAll("tamano");
  const precios = datos.getAll("precio");
  const stocks = datos.getAll("stock");

  if (sabores.length === 0) {
    return { ok: false, error: "Agrega al menos una variante." };
  }
  if (
    sabores.length > MAX_VARIANTES ||
    [tamanos, precios, stocks].some((lista) => lista.length !== sabores.length)
  ) {
    return { ok: false, error: "Las variantes llegaron incompletas." };
  }

  const variantes: DatosVariante[] = [];
  for (let i = 0; i < sabores.length; i++) {
    const sabor = comoTexto(sabores[i]);
    const tamano = comoTexto(tamanos[i]);
    const precio = comoPrecio(comoTexto(precios[i]));
    const stock = comoTexto(stocks[i]);

    if (sabor.length > MAX_TEXTO || tamano.length > MAX_TEXTO) {
      return { ok: false, error: `Variante ${i + 1}: sabor o tamaño demasiado largo.` };
    }
    if (!precio) {
      return { ok: false, error: `Variante ${i + 1}: el precio debe ser mayor que 0, con hasta 2 decimales.` };
    }
    if (!STOCK.test(stock)) {
      return { ok: false, error: `Variante ${i + 1}: el stock debe ser un número entero (0 o más).` };
    }

    variantes.push({
      sabor: sabor || null,
      tamano: tamano || null,
      precio,
      stock: Number(stock),
    });
  }

  return {
    ok: true,
    producto: { nombre, descripcion, categoria, objetivos, imagen, precioBase, infoNutricional: infoNutricional || null },
    variantes,
  };
}

/**
 * Crea un producto con sus variantes. Sólo para administradores.
 * Si todo sale bien redirige al listado; si no, devuelve el error para mostrarlo.
 */
export async function crearProducto(datos: FormData): Promise<ResultadoProducto> {
  await verificarAdmin();

  const lectura = leerFormulario(datos);
  if (!lectura.ok) return lectura;
  const { producto, variantes } = lectura;

  try {
    await prisma.producto.create({
      data: {
        ...producto,
        variantes: { create: variantes },
      },
    });
  } catch (e) {
    console.error("crearProducto:", e);
    return { ok: false, error: "No se pudo guardar el producto. Intenta de nuevo." };
  }

  // Fuera del try: redirect() funciona lanzando una excepción especial.
  revalidatePath("/productos");
  revalidatePath("/admin/productos");
  redirect("/admin/productos");
}