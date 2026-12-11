"use client";

import { ganadores, historial } from "@/lib/puntaje";
import { colorJugador } from "@/lib/config";
import { useIdioma } from "@/lib/idioma";
import type { Jugador, Respuesta, Slot } from "@/lib/tipos";
import { Avatar, Ficha } from "./Marca";

/** Ordena a los jugadores con "yo" primero y el resto por puesto. */
export function conmigoPrimero(jugadores: Jugador[], miSlot: Slot): Jugador[] {
  return [...jugadores].sort((a, b) => (a.slot === miSlot ? -1 : b.slot === miSlot ? 1 : a.slot - b.slot));
}

/** Marcador por ronda: una columna por jugador y el total acumulado. */
export default function Historial({
  respuestas,
  letras,
  hastaRonda,
  jugadores,
  miSlot,
  ids,
}: {
  respuestas: Respuesta[];
  letras: string[];
  hastaRonda: number;
  jugadores: Jugador[];
  miSlot: Slot;
  /** Categorías de la partida. */
  ids: string[];
}) {
  const { t } = useIdioma();
  const orden = conmigoPrimero(jugadores, miSlot);
  const slots = orden.map((j) => j.slot);
  const { filas, totales } = historial(respuestas, letras, hastaRonda, ids, slots);
  if (filas.length === 0) return null;

  const lideres = ganadores(totales, slots);
  const columnas = { gridTemplateColumns: `3.25rem repeat(${orden.length}, minmax(3.5rem, 1fr))` };

  return (
    <div className="overflow-hidden rounded-[28px] border-2 border-borde bg-white shadow-[0_6px_0_var(--color-borde)]">
      <div className="overflow-x-auto">
        <div className="w-max min-w-full">
          {/* Cabecera: jugadores */}
          <div style={columnas} className="grid items-end gap-1 border-b-2 border-borde bg-cielo-suave px-3 py-3">
            <span className="etiqueta pb-1">{t.historial.ronda}</span>
            {orden.map((j) => (
              <span key={j.slot} className="flex min-w-0 flex-col items-center gap-1">
                <Avatar nombre={j.nombre} slot={j.slot} tamano="sm" />
                <span className="w-full truncate text-center text-xs font-extrabold" style={{ color: colorJugador(j.slot).fondo }}>
                  {j.slot === miSlot ? t.comun.tu : j.nombre}
                </span>
              </span>
            ))}
          </div>

          {/* Rondas */}
          <ol>
            {filas.map((f) => {
              const gana = ganadores(f.puntos, slots);
              return (
                <li key={f.ronda} style={columnas} className="grid items-center gap-1 border-b-2 border-borde/70 px-3 py-2 last:border-b-0">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 text-right text-[11px] font-extrabold text-tinta-suave">{f.ronda}</span>
                    <Ficha letra={f.letra} tamano="xs" tono="cielo" />
                  </span>
                  {slots.map((s) => (
                    <span
                      key={s}
                      className={`text-center font-display text-lg tabular-nums ${gana.includes(s) ? "font-bold" : "text-tinta-suave"}`}
                      style={gana.includes(s) ? { color: colorJugador(s).fondo } : undefined}
                    >
                      {f.puntos[s]}
                      {gana.includes(s) && <span className="ml-0.5 text-xs">★</span>}
                    </span>
                  ))}
                </li>
              );
            })}
          </ol>

          {/* Total */}
          <div style={columnas} className="grid items-center gap-1 bg-tinta px-3 py-3 text-white">
            <span className="text-[11px] font-extrabold tracking-wider text-white/70 uppercase">{t.historial.total}</span>
            {slots.map((s) => (
              <span key={s} className="text-center font-display text-2xl font-bold tabular-nums">
                {totales[s]}
                {lideres.includes(s) && <span className="ml-0.5 text-sm">👑</span>}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
