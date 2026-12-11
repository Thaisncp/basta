// Recuerda en este navegador qué jugador eres en cada sala.
import { CONFIG_BASE, type ConfigPartida } from "./config";
import type { Slot } from "./tipos";

function leer(clave: string): string | null {
  try {
    return window.localStorage.getItem(clave);
  } catch {
    return null;
  }
}

function escribir(clave: string, valor: string) {
  try {
    window.localStorage.setItem(clave, valor);
  } catch {
    /* modo privado: se juega igual, solo no se recuerda */
  }
}

export const leerSlot = (codigo: string): Slot | null => {
  const v = Number(leer(`basta:slot:${codigo}`));
  return Number.isInteger(v) && v >= 1 && v <= 8 ? v : null;
};
export const guardarSlot = (codigo: string, slot: Slot) => escribir(`basta:slot:${codigo}`, String(slot));
export const leerNombre = () => leer("basta:nombre") ?? "";
export const guardarNombre = (nombre: string) => escribir("basta:nombre", nombre);

/** Última configuración usada al crear una partida, para no tener que elegirla de nuevo. */
export const leerConfig = (): ConfigPartida => {
  try {
    const guardada = JSON.parse(leer("basta:config") ?? "null") as Partial<ConfigPartida> | null;
    return { ...CONFIG_BASE, ...guardada, categorias: guardada?.categorias?.length ? guardada.categorias : CONFIG_BASE.categorias };
  } catch {
    return CONFIG_BASE;
  }
};
export const guardarConfig = (config: ConfigPartida) => escribir("basta:config", JSON.stringify(config));
