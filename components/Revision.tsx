"use client";

import { useState } from "react";
import { colorJugador, configDe, OPCIONES_CORRECCION, PUNTOS } from "@/lib/config";
import { useCategorias, useIdioma } from "@/lib/idioma";
import { ganadores, resultadoRonda, type DetalleCategoria } from "@/lib/puntaje";
import type { Jugador, Partida, Respuesta, Slot } from "@/lib/tipos";
import Historial, { conmigoPrimero } from "./Historial";
import { Avatar, Ficha } from "./Marca";
import Puntos from "./Puntos";

// Columnas de respuestas según cuántos jugadores hay (4 → 2×2 en lugar de 3 + 1).
const COLUMNAS: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-2",
  5: "sm:grid-cols-2 lg:grid-cols-3",
  6: "sm:grid-cols-2 lg:grid-cols-3",
};

/** Fin de ronda: las respuestas de todos, puntaje automático y corrección manual. */
export default function Revision({
  partida,
  respuestas,
  miSlot,
  jugadores,
  onCorregir,
  onContinuar,
  onFinalizar,
  onVerFinal,
}: {
  partida: Partida;
  respuestas: Respuesta[];
  miSlot: Slot;
  jugadores: Jugador[];
  onCorregir: (slot: Slot, categoria: string, valor: number | null) => void;
  onContinuar: () => void;
  onFinalizar: () => void;
  /** Se usa cuando ya se jugaron todas las rondas acordadas. */
  onVerFinal: () => void;
}) {
  const { t } = useIdioma();
  const categorias = useCategorias(partida);
  const ids = categorias.map((c) => c.id);
  const { rondas } = configDe(partida);
  const ultima = rondas !== null && partida.ronda >= rondas;
  const [avanzando, setAvanzando] = useState(false);

  const orden = conmigoPrimero(jugadores, miSlot);
  const slots = orden.map((j) => j.slot);
  const res = resultadoRonda(respuestas, partida.ronda, partida.letra, ids, slots);
  const totales: Record<Slot, number> = Object.fromEntries(slots.map((s) => [s, res[s].total]));
  const gana = ganadores(totales, slots);
  const porPuntos = [...orden].sort((a, b) => totales[b.slot] - totales[a.slot]);

  const nombreDe = (s: Slot) => (s === miSlot ? t.comun.tu : (jugadores.find((j) => j.slot === s)?.nombre ?? t.comun.jugador(s)));
  const lista = (ss: Slot[]) => ss.map((s) => jugadores.find((j) => j.slot === s)?.nombre ?? "").join(` ${t.comun.y} `);
  const quien = partida.parado_por === miSlot ? t.sala.gritoTu : t.sala.gritoRival(nombreDe(partida.parado_por ?? 0));

  const veredicto =
    gana.length === 0
      ? t.revision.empate
      : gana.length > 1
        ? t.revision.empateArriba
        : gana[0] === miSlot
          ? t.revision.ganaste
          : t.revision.fueDe(lista(gana));

  const marcadorRonda = (compacto: boolean) => (
    <ol className={compacto ? "grid grid-cols-2 gap-2 sm:grid-cols-3" : "space-y-2"}>
      {porPuntos.map((j) => (
        <li
          key={j.slot}
          className={`flex min-w-0 items-center gap-2.5 rounded-2xl border-2 px-2.5 py-1.5 ${
            j.slot === miSlot ? "border-primario/25 bg-primario-suave" : "border-borde bg-white"
          }`}
        >
          <Avatar nombre={j.nombre} slot={j.slot} tamano="sm" />
          <span className="min-w-0 flex-1 truncate text-sm font-extrabold text-tinta-suave">
            {nombreDe(j.slot)} {gana.includes(j.slot) && "👑"}
          </span>
          <span className="font-display text-xl font-bold tabular-nums sm:text-2xl" style={{ color: colorJugador(j.slot).fondo }}>
            {totales[j.slot]}
          </span>
        </li>
      ))}
    </ol>
  );

  return (
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-6">
      <div className="space-y-5">
        {/* Encabezado */}
        <div className="tarjeta animate-subir p-4! sm:p-5!">
          <div className="flex items-center gap-4">
            <Ficha letra={partida.letra} tamano="md" className="-rotate-3" />
            <div className="min-w-0">
              <p className="etiqueta">
                {t.revision.finRonda(partida.ronda)}
                {rondas !== null && ` · ${t.comun.rondaDe(partida.ronda, rondas)}`}
              </p>
              <p className="titulo text-2xl sm:text-3xl">✋ {quien}</p>
              <p className="text-sm font-semibold text-tinta-suave">
                {t.revision.instrucciones} (<b className="text-tinta">Auto</b> {t.revision.autoEs}).
              </p>
            </div>
          </div>
          {/* En móvil y tableta el marcador de la ronda va aquí; en escritorio, en la columna lateral */}
          <div className="mt-4 xl:hidden">{marcadorRonda(true)}</div>
        </div>

        {/* Una tarjeta por categoría con la respuesta de cada jugador */}
        <div className="space-y-3">
          {categorias.map((c, i) => (
            <div
              key={c.id}
              style={{ animationDelay: `${0.04 * i}s` }}
              className="animate-subir space-y-2.5 rounded-3xl border-2 border-borde bg-white p-3 shadow-[0_4px_0_var(--color-borde)] sm:p-4"
            >
              <h3 className="flex items-center gap-2.5 px-1">
                <span aria-hidden className="grid size-9 place-items-center rounded-xl bg-cielo-suave text-lg">{c.icono}</span>
                <span className="etiqueta wrap-break-word text-tinta!">{c.nombre}</span>
              </h3>
              <ul className={`grid gap-2 ${COLUMNAS[Math.min(slots.length, 6)] ?? "sm:grid-cols-2 lg:grid-cols-3"}`}>
                {orden.map((j) => {
                  const d = res[j.slot].detalle[i];
                  const color = colorJugador(j.slot).fondo;
                  return (
                    <li
                      key={j.slot}
                      className={`flex min-w-0 items-center gap-2.5 rounded-2xl px-2 py-1.5 ${
                        d.correccion !== null ? "bg-cielo-suave ring-2 ring-cielo" : "bg-cielo-suave/50"
                      }`}
                    >
                      <span aria-hidden className="h-10 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase">
                          <span className="truncate" style={{ color }}>{nombreDe(j.slot)}</span>
                          {d.automatico === PUNTOS.repetida && d.correccion === null && (
                            <span className="shrink-0 rounded-full bg-cielo px-1.5 py-px text-[10px] text-tinta normal-case">{t.revision.repetida}</span>
                          )}
                        </span>
                        <span className={`block truncate font-display text-lg leading-tight lg:text-xl ${d.valor.trim() ? "font-medium" : "text-tinta-suave/50"}`}>
                          {d.valor.trim() || "—"}
                        </span>
                      </span>
                      <Puntos valor={d.puntos} />
                      <Corrector d={d} onCorregir={(v) => onCorregir(j.slot, d.categoria, v)} />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Columna lateral: resultado de la ronda, acciones y marcador general */}
      <aside className="grid items-start gap-5 md:grid-cols-2 xl:sticky xl:top-24 xl:grid-cols-1 xl:self-start">
        <div className="tarjeta animate-subir space-y-4 p-5! [animation-delay:.1s]">
          <div>
            <p className="etiqueta">{t.revision.rondaLetra(partida.ronda, partida.letra)}</p>
            <p className="titulo text-2xl">{veredicto}</p>
          </div>
          <div className="hidden xl:block">{marcadorRonda(false)}</div>
          {ultima ? (
            <>
              <p className="rounded-2xl bg-acento-suave px-3 py-2 text-center font-display font-semibold text-acento-oscuro">
                🏁 {t.revision.ultimaRonda}
              </p>
              <button disabled={avanzando} onClick={() => { setAvanzando(true); onVerFinal(); }} className="boton-principal w-full text-xl">
                {t.revision.verFinal}
              </button>
            </>
          ) : (
            <>
              <button disabled={avanzando} onClick={() => { setAvanzando(true); onContinuar(); }} className="boton-principal w-full text-xl">
                {t.revision.siguiente}
              </button>
              <button onClick={onFinalizar} className="boton-secundario w-full">{t.revision.terminar}</button>
              <p className="text-center text-xs font-semibold text-tinta-suave">{t.revision.deAcuerdo}</p>
            </>
          )}
        </div>

        <div className="space-y-3">
          <h2 className="etiqueta px-1">{t.revision.marcadorGeneral}</h2>
          <Historial respuestas={respuestas} letras={partida.letras} hastaRonda={partida.ronda} jugadores={jugadores} miSlot={miSlot} ids={ids} />
        </div>
      </aside>
    </section>
  );
}

function Corrector({ d, onCorregir }: { d: DetalleCategoria; onCorregir: (v: number | null) => void }) {
  const { t } = useIdioma();
  const corregido = d.correccion !== null;
  return (
    <select
      aria-label={t.revision.corregir}
      value={corregido ? String(d.correccion) : ""}
      onChange={(e) => onCorregir(e.target.value === "" ? null : Number(e.target.value))}
      title={t.revision.automatico(d.automatico)}
      className={`h-9 w-16 shrink-0 cursor-pointer rounded-xl border-2 bg-white px-1.5 text-xs font-bold outline-none focus:border-primario ${
        corregido ? "border-acento text-acento-oscuro" : "border-borde-fuerte text-tinta-suave"
      }`}
    >
      <option value="">Auto</option>
      {OPCIONES_CORRECCION.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
