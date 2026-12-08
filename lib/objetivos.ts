export const objetivos = {
    masa_muscular: { nombre: "Ganar masa muscular"},
    perdida_peso: { nombre: "Bajar de peso"},
    rendimiento: { nombre: "Mejorar rendimiento"},
} as const;

export type ObjetivoSlug = keyof typeof objetivos;

export function esObjetivoValido(valor: unknown): valor is ObjetivoSlug {
    return typeof valor === "string" && Object.hasOwn(objetivos, valor);
}