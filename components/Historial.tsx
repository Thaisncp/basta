"use client";

import { historial } from "@/lib/puntaje";
import { useIdioma } from "@/lib/idioma";
import type { Respuesta, Slot } from "@/lib/tipos";
import { Avatar, Ficha } from "./Marca";

/** Marcador por ronda, cara a cara, con el total acumulado. */
export default function Historial({
  respuestas,
  letras,
  hastaRonda,
  nombres,
  miSlot,
  ids,
}: {
  respuestas: Respuesta[];
  letras: string[];
  hastaRonda: number;
  nombres: Record<Slot, string>;
  miSlot: Slot;
  /** Categorías de la partida. */
  ids: string[];
}) {
  const { t } = useIdioma();
  const { filas, totales } = historial(respuestas, letras, hastaRonda, ids);
  const rivalSlot: Slot = miSlot === 1 ? 2 : 1;
  if (filas.length === 0) return null;

  const celda = (s: Slot, valor: number, gana: boolean) => (
    <span
      className={`font-display text-xl tabular-nums ${
        gana ? `font-bold ${s === miSlot ? "text-primario" : "text-acento-oscuro"}` : "text-tinta-suave"
      }`}
    >
      {valor}
      {gana && <span className="ml-1 text-sm">★</span>}
    </span>
  );

  return (
    <div className="overflow-hidden rounded-[28px] border-2 border-borde bg-white shadow-[0_6px_0_var(--color-borde)]">
      {/* Cabecera */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-b-2 border-borde bg-cielo-suave px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar nombre={nombres[miSlot]} tono="primario" />
          <span className="truncate font-display text-lg font-semibold text-primario">{t.comun.tu}</span>
        </div>
        <span className="etiqueta">{t.historial.ronda}</span>
        <div className="flex min-w-0 flex-row-reverse items-center gap-2">
          <Avatar nombre={nombres[rivalSlot]} tono="acento" />
          <span className="truncate font-display text-lg font-semibold text-acento-oscuro">{nombres[rivalSlot]}</span>
        </div>
      </div>

      {/* Rondas */}
      <ol>
        {filas.map((f) => {
          const gana: Slot | null = f.puntos[1] === f.puntos[2] ? null : f.puntos[1] > f.puntos[2] ? 1 : 2;
          return (
            <li key={f.ronda} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-b-2 border-borde/70 px-5 py-2.5 last:border-b-0">
              <span>{celda(miSlot, f.puntos[miSlot], gana === miSlot)}</span>
              <span className="flex items-center gap-2">
                <span className="w-4 text-right text-xs font-extrabold text-tinta-suave">{f.ronda}</span>
                <Ficha letra={f.letra} tamano="xs" tono="cielo" />
              </span>
              <span className="text-right">{celda(rivalSlot, f.puntos[rivalSlot], gana === rivalSlot)}</span>
            </li>
          );
        })}
      </ol>

      {/* Total */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 bg-tinta px-5 py-3 text-white">
        <span className="font-display text-3xl font-bold tabular-nums">{totales[miSlot]}</span>
        <span className="text-xs font-extrabold tracking-wider text-white/70 uppercase">{t.historial.total}</span>
        <span className="text-right font-display text-3xl font-bold tabular-nums">{totales[rivalSlot]}</span>
      </div>
    </div>
  );
}
