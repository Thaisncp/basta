import { PUNTOS } from "./config";
import type { Respuesta, Slot } from "./tipos";

/** Minúsculas, sin tildes (pero conservando la ñ) y sin espacios de sobra. */
export function normalizar(texto: string | undefined | null): string {
  return (texto ?? "")
    .toLowerCase()
    .replace(/ñ/g, "\u0000")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\u0000/g, "ñ")
    .replace(/\s+/g, " ")
    .trim();
}

export function empiezaCon(texto: string | undefined, letra: string | null): boolean {
  const t = normalizar(texto);
  return Boolean(letra) && t.length > 0 && t.startsWith(normalizar(letra));
}

export interface DetalleCategoria {
  categoria: string;
  valor: string;
  automatico: number;
  correccion: number | null;
  puntos: number;
}

/** Puntaje automático de una categoría: vale la mitad si cualquier otro jugador puso lo mismo. */
export function puntajeAutomatico(
  mio: string | undefined,
  otros: (string | undefined)[],
  letra: string | null,
): number {
  if (!empiezaCon(mio, letra)) return PUNTOS.invalida;
  const propio = normalizar(mio);
  if (otros.some((o) => empiezaCon(o, letra) && normalizar(o) === propio)) return PUNTOS.repetida;
  return PUNTOS.unica;
}

/** Puntaje de una ronda para las categorías de la partida (`ids`), comparando con las respuestas de los demás. */
export function detalleRonda(
  mia: Respuesta | undefined,
  otras: (Respuesta | undefined)[],
  letra: string | null,
  ids: string[],
): { detalle: DetalleCategoria[]; total: number } {
  const detalle = ids.map((id) => {
    const valor = mia?.valores?.[id] ?? "";
    const automatico = puntajeAutomatico(valor, otras.map((o) => o?.valores?.[id]), letra);
    const c = mia?.correcciones?.[id];
    const correccion = typeof c === "number" ? c : null;
    return { categoria: id, valor, automatico, correccion, puntos: correccion ?? automatico };
  });
  return { detalle, total: detalle.reduce((s, d) => s + d.puntos, 0) };
}

export function buscarRespuesta(
  respuestas: Respuesta[],
  ronda: number,
  slot: Slot,
): Respuesta | undefined {
  return respuestas.find((r) => r.ronda === ronda && r.slot === slot);
}

/** Resultado de una ronda para cada jugador. */
export function resultadoRonda(
  respuestas: Respuesta[],
  ronda: number,
  letra: string | null,
  ids: string[],
  slots: Slot[],
): Record<Slot, { detalle: DetalleCategoria[]; total: number }> {
  const de = Object.fromEntries(slots.map((s) => [s, buscarRespuesta(respuestas, ronda, s)]));
  return Object.fromEntries(
    slots.map((s) => [s, detalleRonda(de[s], slots.filter((o) => o !== s).map((o) => de[o]), letra, ids)]),
  );
}

/** Quiénes tienen el puntaje más alto (más de uno si empatan). Vacío si todos empatan. */
export function ganadores(puntos: Record<Slot, number>, slots: Slot[]): Slot[] {
  if (slots.length === 0) return [];
  const max = Math.max(...slots.map((s) => puntos[s] ?? 0));
  const arriba = slots.filter((s) => (puntos[s] ?? 0) === max);
  return arriba.length === slots.length && slots.length > 1 ? [] : arriba;
}

export interface FilaHistorial {
  ronda: number;
  letra: string | null;
  puntos: Record<Slot, number>;
}

/** Totales por ronda ya cerrada (hasta `hastaRonda` inclusive). */
export function historial(
  respuestas: Respuesta[],
  letras: string[],
  hastaRonda: number,
  ids: string[],
  slots: Slot[],
): { filas: FilaHistorial[]; totales: Record<Slot, number> } {
  const filas: FilaHistorial[] = [];
  const totales: Record<Slot, number> = Object.fromEntries(slots.map((s) => [s, 0]));
  for (let ronda = 1; ronda <= hastaRonda; ronda++) {
    const letra = letras[ronda - 1] ?? null;
    const res = resultadoRonda(respuestas, ronda, letra, ids, slots);
    const puntos: Record<Slot, number> = Object.fromEntries(slots.map((s) => [s, res[s].total]));
    for (const s of slots) totales[s] += puntos[s];
    filas.push({ ronda, letra, puntos });
  }
  return { filas, totales };
}

/** Sortea una letra que no haya salido en el ciclo actual. */
export function sortearLetra(letras: string[], posibles: string[], azar: () => number = Math.random): string {
  const enCiclo = letras.slice(letras.length - (letras.length % posibles.length));
  const disponibles = posibles.filter((l) => !enCiclo.includes(l));
  return disponibles[Math.floor(azar() * disponibles.length)];
}
