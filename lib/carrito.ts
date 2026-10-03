"use client";
import { useSyncExternalStore } from "react";

export type ItemCarrito = {
  varianteId: string;   // clave única del ítem en el carrito
  productoId: string;
  nombre: string;
  imagen: string;
  categoria: string;
  etiqueta: string;     // "Chocolate · 1 kg"
  precio: number;
  stock: number;        // tope, para no permitir más de lo que hay
  cantidad: number;
};

const CLAVE = "carrito-fitstrong";
const VACIO: ItemCarrito[] = [];

// --- El store, fuera de React ---

let items: ItemCarrito[] = VACIO;
let inicializado = false;
const oyentes = new Set<() => void>();

function leerStorage(): ItemCarrito[] {
  try {
    const guardado = localStorage.getItem(CLAVE);
    const parseado = guardado ? JSON.parse(guardado) : null;
    return Array.isArray(parseado) ? parseado : VACIO;
  } catch {
    return VACIO; // JSON corrupto o storage bloqueado
  }
}

function emitir() {
  for (const oyente of oyentes) oyente();
}

function escribir(nuevos: ItemCarrito[]) {
  items = nuevos;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nuevos));
  } catch {
    // Storage bloqueado: el carrito igual funciona en memoria.
  }
  emitir();
}

// Si el carrito cambia en otra pestaña, nos ponemos al día.
function alCambiarStorage(e: StorageEvent) {
  if (e.key !== CLAVE) return;
  items = leerStorage();
  emitir();
}

function subscribe(oyente: () => void) {
  if (oyentes.size === 0) window.addEventListener("storage", alCambiarStorage);
  oyentes.add(oyente);

  return () => {
    oyentes.delete(oyente);
    if (oyentes.size === 0) window.removeEventListener("storage", alCambiarStorage);
  };
}

function getSnapshot(): ItemCarrito[] {
  if (typeof window === "undefined") return VACIO;

  if (!inicializado) {
    inicializado = true;
    items = leerStorage();
  }
  return items;
}

function getServerSnapshot(): ItemCarrito[] {
  return VACIO;
}

// Para saber si ya pasamos la hidratación: el snapshot del servidor es false
// y el del cliente true, así que React re-renderiza en cuanto puede leer el store.

const siempreTrue = () => true;
const siempreFalse = () => false;

// --- Acciones ---

export function agregar(item: Omit<ItemCarrito, "cantidad">, cantidad = 1) {
  const actuales = getSnapshot();
  const existente = actuales.find((i) => i.varianteId === item.varianteId);

  escribir(
    existente
      ? actuales.map((i) =>
          i.varianteId === item.varianteId
            ? { ...i, cantidad: Math.min(i.cantidad + cantidad, i.stock) }
            : i,
        )
      : [...actuales, { ...item, cantidad: Math.min(cantidad, item.stock) }],
  );
}

export function quitar(varianteId: string) {
  escribir(getSnapshot().filter((i) => i.varianteId !== varianteId));
}

export function cambiarCantidad(varianteId: string, cantidad: number) {
  if (cantidad <= 0) {
    quitar(varianteId);
    return;
  }

  escribir(
    getSnapshot().map((i) =>
      i.varianteId === varianteId
        ? { ...i, cantidad: Math.min(cantidad, i.stock) }
        : i,
    ),
  );
}

export function vaciar() {
  escribir([]);
}

// --- El hook ---

export function useCarrito() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const listo = useSyncExternalStore(subscribe, siempreTrue, siempreFalse);

  const cantidadTotal = items.reduce((suma, i) => suma + i.cantidad, 0);
  const total = items.reduce((suma, i) => suma + i.precio * i.cantidad, 0);

  return { items, listo, agregar, quitar, cambiarCantidad, vaciar, cantidadTotal, total };
}