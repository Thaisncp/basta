"use client";

import { useState } from "react";
import { CATEGORIAS, OPCIONES_CORRECCION } from "@/lib/config";
import { buscarRespuesta, detalleRonda, normalizar, type DetalleCategoria } from "@/lib/puntaje";
import type { Partida, Respuesta, Slot } from "@/lib/tipos";
import Historial from "./Historial";
import { Avatar, Ficha } from "./Marca";
import Puntos from "./Puntos";

/** Fin de ronda: respuestas cara a cara, puntaje automático y corrección manual. */
export default function Revision({
  partida,
  respuestas,
  miSlot,
  nombres,
  onCorregir,
  onContinuar,
  onFinalizar,
}: {
  partida: Partida;
  respuestas: Respuesta[];
  miSlot: Slot;
  nombres: Record<Slot, string>;
  onCorregir: (slot: Slot, categoria: string, valor: number | null) => void;
  onContinuar: () => void;
  onFinalizar: () => void;
}) {
  const [avanzando, setAvanzando] = useState(false);
  const rivalSlot: Slot = miSlot === 1 ? 2 : 1;
  const orden: Slot[] = [miSlot, rivalSlot];
  const r: Record<Slot, Respuesta | undefined> = {
    1: buscarRespuesta(respuestas, partida.ronda, 1),
    2: buscarRespuesta(respuestas, partida.ronda, 2),
  };
  const res: Record<Slot, ReturnType<typeof detalleRonda>> = {
    1: detalleRonda(r[1], r[2], partida.letra),
    2: detalleRonda(r[2], r[1], partida.letra),
  };
  const quien = partida.parado_por === miSlot ? "¡Tú gritaste Basta!" : `¡${nombres[rivalSlot]} gritó Basta!`;
  const nombre = (s: Slot) => (s === miSlot ? "Tú" : nombres[s]);
  const tono = (s: Slot): "primario" | "acento" => (s === miSlot ? "primario" : "acento");
  const gana: Slot | null = res[1].total === res[2].total ? null : res[1].total > res[2].total ? 1 : 2;

  return (
    <section className="space-y-5 lg:space-y-6">
      {/* Encabezado + marcador de la ronda */}
      <div className="tarjeta animate-subir p-4! sm:p-6!">
        <div className="flex items-center gap-4">
          <Ficha letra={partida.letra} tamano="md" className="-rotate-3" />
          <div className="min-w-0">
            <p className="etiqueta">Fin de la ronda {partida.ronda}</p>
            <p className="titulo text-2xl sm:text-3xl">✋ {quien}</p>
            <p className="text-sm font-semibold text-tinta-suave">Revisen las respuestas y corrijan lo que no valga.</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          {orden.map((s, i) => (
            <div
              key={s}
              className={`flex min-w-0 items-center gap-3 rounded-3xl border-2 px-3 py-3 ${i === 1 ? "order-3 flex-row-reverse text-right" : ""} ${
                tono(s) === "primario" ? "border-primario/20 bg-primario-suave" : "border-acento/25 bg-acento-suave"
              }`}
            >
              <span className="hidden min-[400px]:block"><Avatar nombre={nombres[s]} tono={tono(s)} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-extrabold text-tinta-suave">
                  {nombre(s)} {gana === s && "👑"}
                </span>
                <span className={`block font-display text-3xl font-bold tabular-nums sm:text-4xl ${tono(s) === "primario" ? "text-primario" : "text-acento-oscuro"}`}>
                  {res[s].total}
                </span>
              </span>
            </div>
          ))}
          <span className="order-2 grid size-10 place-items-center rounded-full bg-tinta font-display text-sm font-bold text-white shadow-[0_3px_0_#000]">
            VS
          </span>
        </div>
      </div>

      {/* Una tarjeta por categoría */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4 xl:grid-cols-4">
        {CATEGORIAS.map((c, i) => {
          const mio = normalizar(res[miSlot].detalle[i].valor);
          const iguales = mio !== "" && mio === normalizar(res[rivalSlot].detalle[i].valor);
          return (
            <div
              key={c.id}
              style={{ animationDelay: `${0.04 * i}s` }}
              className="animate-subir rounded-3xl border-2 border-borde bg-white p-3 shadow-[0_4px_0_var(--color-borde)]"
            >
              <div className="mb-2 flex items-center gap-2 px-1">
                <span aria-hidden className="text-lg">{c.icono}</span>
                <p className="etiqueta flex-1">{c.nombre}</p>
                {iguales && <span className="rounded-full bg-cielo px-2 py-0.5 text-[11px] font-extrabold text-tinta">Repetida</span>}
              </div>
              <ul className="space-y-1.5">
                {orden.map((s) => {
                  const d = res[s].detalle[i];
                  return (
                    <li
                      key={s}
                      className={`flex items-center gap-2.5 rounded-2xl px-2 py-1.5 ${d.correccion !== null ? "bg-cielo-suave ring-2 ring-cielo" : ""}`}
                    >
                      <span className="sr-only">{nombre(s)}:</span>
                      <span aria-hidden className={`h-9 w-1.5 shrink-0 rounded-full ${s === miSlot ? "bg-primario" : "bg-acento"}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-extrabold text-tinta-suave uppercase">{nombre(s)}</span>
                        <span className={`block truncate font-display text-lg leading-tight ${d.valor.trim() ? "font-medium" : "text-tinta-suave/60"}`}>
                          {d.valor.trim() || "—"}
                        </span>
                      </span>
                      <Puntos valor={d.puntos} />
                      <Corrector d={d} onCorregir={(v) => onCorregir(s, d.categoria, v)} />
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        <div className="flex items-center gap-3 rounded-3xl border-2 border-dashed border-borde-fuerte px-4 py-3 text-sm font-semibold text-tinta-suave">
          <span aria-hidden className="text-3xl">⚖️</span>
          <p>¿Algo no vale? Cambia su puntaje con el selector. <b className="text-tinta">Auto</b> = cálculo automático.</p>
        </div>
      </div>

      {/* Acciones + marcador general */}
      <div className="grid items-start gap-5 pt-2 lg:grid-cols-2 lg:gap-6">
        <div className="tarjeta space-y-4 lg:sticky lg:top-24">
          <div>
            <p className="etiqueta">¿Todo revisado?</p>
            <p className="titulo text-2xl">
              {gana === null ? "Ronda empatada" : gana === miSlot ? "¡Ganaste esta ronda! 🎉" : `Esta ronda fue de ${nombres[rivalSlot]}`}
            </p>
            <p className="text-sm font-semibold text-tinta-suave">
              Cuando los dos estén de acuerdo con los puntos, pasen a la siguiente letra.
            </p>
          </div>
          <button disabled={avanzando} onClick={() => { setAvanzando(true); onContinuar(); }} className="boton-principal w-full text-xl">
            Siguiente ronda →
          </button>
          <button onClick={onFinalizar} className="boton-secundario w-full">Terminar partida</button>
        </div>

        <div className="space-y-3">
          <h2 className="etiqueta px-1">Marcador general</h2>
          <Historial respuestas={respuestas} letras={partida.letras} hastaRonda={partida.ronda} nombres={nombres} miSlot={miSlot} />
        </div>
      </div>
    </section>
  );
}

function Corrector({ d, onCorregir }: { d: DetalleCategoria; onCorregir: (v: number | null) => void }) {
  const corregido = d.correccion !== null;
  return (
    <select
      aria-label="Corregir puntaje"
      value={corregido ? String(d.correccion) : ""}
      onChange={(e) => onCorregir(e.target.value === "" ? null : Number(e.target.value))}
      title={`Automático: ${d.automatico}`}
      className={`h-9 w-16 shrink-0 cursor-pointer rounded-xl border-2 bg-white px-1.5 text-xs font-bold outline-none focus:border-primario ${
        corregido ? "border-acento text-acento-oscuro" : "border-borde-fuerte text-tinta-suave"
      }`}
    >
      <option value="">Auto</option>
      {OPCIONES_CORRECCION.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
