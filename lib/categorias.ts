/**
 * Categorías del catálogo. La clave es el segmento que se usa en la URL
 * (/productos/[categoria]) y coincide con Producto.categoria en la base de datos.
 */

export const categorias = {
  proteina: {
    nombre: "Proteínas",
    descripcion: "Whey, caseína y proteínas vegetales para recuperación muscular.",
  },
  creatina: {
    nombre: "Creatinas",
    descripcion: "Monohidrato y HCL para ganar fuerza y volumen.",
  },
  preentreno: {
    nombre: "Preentrenos",
    descripcion: "Energía, foco y congestión muscular antes de entrenar.",
  },
  vitaminas: {
    nombre: "Vitaminas",
    descripcion: "Micronutrientes y omegas para sostener la carga de entrenamiento.",
  },
} as const;

export type CategoriaSlug = keyof typeof categorias;

export function esCategoriaValida(valor: string): valor is CategoriaSlug {
  return Object.hasOwn(categorias, valor);
}

