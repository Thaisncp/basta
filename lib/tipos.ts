import type { ConfigPartida } from "./config";

/** Puesto del jugador en la sala: 1 = quien la creó, luego en orden de llegada (máx. 8). */
export type Slot = number;
export type Estado = "esperando" | "jugando" | "revision" | "finalizada";

export interface Partida {
  id: string;
  codigo: string;
  estado: Estado;
  ronda: number;
  letra: string | null;
  letras: string[];
  parado_por: Slot | null;
  config?: Partial<ConfigPartida> | null; // opciones elegidas al crear la sala (null en partidas antiguas)
}

export interface Jugador {
  id: string;
  partida_id: string;
  slot: Slot;
  nombre: string;
}

export interface Respuesta {
  partida_id: string;
  ronda: number;
  slot: Slot;
  valores: Record<string, string>;
  correcciones: Record<string, number>;
}
