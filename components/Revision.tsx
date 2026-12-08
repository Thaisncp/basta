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

  const veredicto =
    gana === null ? "Ronda empatada 🤝" : gana === miSlot ? "¡Ganaste esta ronda! 🎉" : `Esta ronda fue de ${nombres[rivalSlot]}`;

  const marcadorRonda = (compacto: boolean) => (
    <div className={compacto ? "grid grid-cols-2 gap-2" : "space-y-2"}>
      {orden.map((s) => (
        <div
          key={s}
          className={`flex min-w-0 items-center gap-3 rounded-2xl border-2 px-3 py-2 ${
            tono(s) === "primario" ? "border-primario/20 bg-primario-suave" : "border-acento/25 bg-acento-suave"
          }`}
        >
          <span className={compacto ? "hidden min-[400px]:block" : ""}><Avatar nombre={nombres[s]} tono={tono(s)} /></span>
          <span className="min-w-0 flex-1 truncate text-sm font-extrabold text-tinta-suave">
            {nombre(s)} {gana === s && "👑"}
          </span>
          <span className={`font-display text-2xl font-bold tabular-nums sm:text-3xl ${tono(s) === "primario" ? "text-primario" : "text-acento-oscuro"}`}>
            {res[s].total}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-6">
      <div className="space-y-5">
        {/* Encabezado */}
        <div className="tarjeta animate-subir p-4! sm:p-5!">
          <div className="flex items-center gap-4">
            <Ficha letra={partida.letra} tamano="md" className="-rotate-3" />
            <div className="min-w-0">
              <p className="etiqueta">Fin de la ronda {partida.ronda}</p>
              <p className="titulo text-2xl sm:text-3xl">✋ {quien}</p>
              <p className="text-sm font-semibold text-tinta-suave">
                Revisen las respuestas. Si algo no vale, cambia su puntaje con el selector (<b className="text-tinta">Auto</b> = automático).
              </p>
            </div>
          </div>
          {/* En móvil y tableta el marcador de la ronda va aquí; en escritorio, en la columna lateral */}
          <div className="mt-4 xl:hidden">{marcadorRonda(true)}</div>
        </div>

        {/* Respuestas cara a cara, una fila por categoría */}
        <div className="space-y-3">
          <div className="hidden grid-cols-[150px_1fr_1fr] gap-4 px-4 md:grid lg:grid-cols-[170px_1fr_1fr]">
            <span className="etiqueta">Categoría</span>
            {orden.map((s) => (
              <span key={s} className={`etiqueta flex items-center gap-2 ${tono(s) === "primario" ? "text-primario!" : "text-acento-oscuro!"}`}>
                <span className={`size-2.5 rounded-full ${tono(s) === "primario" ? "bg-primario" : "bg-acento"}`} />
                {nombre(s)}
              </span>
            ))}
          </div>

          {CATEGORIAS.map((c, i) => {
            const mio = normalizar(res[miSlot].detalle[i].valor);
            const iguales = mio !== "" && mio === normalizar(res[rivalSlot].detalle[i].valor);
            return (
              <div
                key={c.id}
                style={{ animationDelay: `${0.04 * i}s` }}
                className="grid animate-subir gap-2 rounded-3xl border-2 border-borde bg-white p-3 shadow-[0_4px_0_var(--color-borde)] md:grid-cols-[150px_1fr_1fr] md:items-center md:gap-4 md:px-4 lg:grid-cols-[170px_1fr_1fr]"
              >
                <div className="flex items-center gap-2.5 px-1 md:flex-col md:items-start md:gap-1 md:px-0">
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden className="grid size-9 place-items-center rounded-xl bg-cielo-suave text-lg lg:size-10 lg:text-xl">{c.icono}</span>
                    <span className="etiqueta text-tinta!">{c.nombre}</span>
                  </span>
                  {iguales && (
                    <span className="ml-auto rounded-full bg-cielo px-2 py-0.5 text-[11px] font-extrabold text-tinta md:ml-0">Repetida</span>
                  )}
                </div>
                {orden.map((s) => {
                  const d = res[s].detalle[i];
                  return (
                    <div
                      key={s}
                      className={`flex min-w-0 items-center gap-2.5 rounded-2xl px-2 py-1.5 ${
                        d.correccion !== null ? "bg-cielo-suave ring-2 ring-cielo" : tono(s) === "primario" ? "md:bg-primario-suave/60" : "md:bg-acento-suave/60"
                      }`}
                    >
                      <span className="sr-only">{nombre(s)}:</span>
                      <span aria-hidden className={`h-9 w-1.5 shrink-0 rounded-full ${tono(s) === "primario" ? "bg-primario" : "bg-acento"}`} />
                      <span className="min-w-0 flex-1">
                        <span aria-hidden className="block truncate text-[11px] font-extrabold text-tinta-suave uppercase md:hidden">{nombre(s)}</span>
                        <span className={`block truncate font-display text-lg leading-tight lg:text-xl ${d.valor.trim() ? "font-medium" : "text-tinta-suave/50"}`}>
                          {d.valor.trim() || "—"}
                        </span>
                      </span>
                      <Puntos valor={d.puntos} />
                      <Corrector d={d} onCorregir={(v) => onCorregir(s, d.categoria, v)} />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Columna lateral: resultado de la ronda, acciones y marcador general */}
      <aside className="grid items-start gap-5 md:grid-cols-2 xl:sticky xl:top-24 xl:grid-cols-1 xl:self-start">
        <div className="tarjeta animate-subir space-y-4 p-5! [animation-delay:.1s]">
          <div>
            <p className="etiqueta">Ronda {partida.ronda} · letra {partida.letra}</p>
            <p className="titulo text-2xl">{veredicto}</p>
          </div>
          <div className="hidden xl:block">{marcadorRonda(false)}</div>
          <button disabled={avanzando} onClick={() => { setAvanzando(true); onContinuar(); }} className="boton-principal w-full text-xl">
            Siguiente ronda →
          </button>
          <button onClick={onFinalizar} className="boton-secundario w-full">Terminar partida</button>
          <p className="text-center text-xs font-semibold text-tinta-suave">Pasen a la siguiente letra cuando los dos estén de acuerdo.</p>
        </div>

        <div className="space-y-3">
          <h2 className="etiqueta px-1">Marcador general</h2>
          <Historial respuestas={respuestas} letras={partida.letras} hastaRonda={partida.ronda} nombres={nombres} miSlot={miSlot} />
        </div>
      </aside>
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
