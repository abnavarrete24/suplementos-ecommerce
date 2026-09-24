const formateadorPrecio = new Intl.NumberFormat("es", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formatea un precio para mostrarlo en la tienda: 49.9 -> "$49,90". */
export function formatearPrecio(precio: number): string {
  return `$${formateadorPrecio.format(precio)}`;
}
