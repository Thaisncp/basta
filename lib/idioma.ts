"use client";

import { useEffect, useSyncExternalStore } from "react";
import { configDe, verCategoria, type CategoriaVista, type Idioma } from "./config";
import { TEXTOS } from "./textos";
import type { Partida } from "./tipos";

// El idioma elegido se guarda en este navegador. En el servidor siempre se pinta en español
// y, al hidratar, React cambia al idioma guardado sin errores de hidratación.
const CLAVE = "basta:idioma";
const oyentes = new Set<() => void>();

function leer(): Idioma {
  try {
    const v = window.localStorage.getItem(CLAVE);
    if (v === "es" || v === "en") return v;
  } catch {
    /* sin almacenamiento: español */
  }
  return "es";
}

function suscribir(aviso: () => void) {
  oyentes.add(aviso);
  window.addEventListener("storage", aviso);
  return () => {
    oyentes.delete(aviso);
    window.removeEventListener("storage", aviso);
  };
}

export function cambiarIdioma(idioma: Idioma) {
  try {
    window.localStorage.setItem(CLAVE, idioma);
  } catch {
    /* modo privado: dura hasta recargar */
  }
  document.documentElement.lang = idioma;
  oyentes.forEach((o) => o());
}

/** Idioma actual y sus textos. */
export function useIdioma() {
  const idioma = useSyncExternalStore(suscribir, leer, () => "es" as Idioma);
  useEffect(() => {
    document.documentElement.lang = idioma;
  }, [idioma]);
  return { idioma, t: TEXTOS[idioma], cambiarIdioma };
}

/** Categorías de la partida, con sus nombres en el idioma de quien las ve. */
export function useCategorias(partida: Partida): CategoriaVista[] {
  const { idioma } = useIdioma();
  return configDe(partida).categorias.map((c) => verCategoria(c, idioma));
}
