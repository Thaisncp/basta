"use client";

import Link from "next/link";
import { configDe } from "@/lib/config";
import { useIdioma } from "@/lib/idioma";
import { ganadores, historial } from "@/lib/puntaje";
import type { Jugador, Partida, Respuesta, Slot } from "@/lib/tipos";
import Historial, { conmigoPrimero } from "./Historial";
import { Avatar, Confeti } from "./Marca";

const MEDALLAS = ["🥇", "🥈", "🥉"];

export default function Final({
  partida,
  respuestas,
  miSlot,
  jugadores,
}: {
  partida: Partida;
  respuestas: Respuesta[];
  miSlot: Slot;
  jugadores: Jugador[];
}) {
  const { t } = useIdioma();
  const ids = configDe(partida).categorias.map((c) => c.id);
  const slots = conmigoPrimero(jugadores, miSlot).map((j) => j.slot);
  const { totales, filas } = historial(respuestas, partida.letras, partida.ronda, ids, slots);
  const nombre = (s: Slot) => jugadores.find((j) => j.slot === s)?.nombre ?? t.comun.jugador(s);

  // Clasificación (los empatados comparten puesto).
  const ranking = [...slots].sort((a, b) => totales[b] - totales[a] || a - b);
  const puesto = (s: Slot) => 1 + ranking.filter((o) => totales[o] > totales[s]).length;
  const gana = ganadores(totales, slots);
  const gane = gana.length === 1 && gana[0] === miSlot;
  const empate = gana.length === 0 || (gana.length > 1 && gana.includes(miSlot));
  const resultado = empate
    ? t.final.empate
    : gane
      ? t.final.ganaste
      : t.final.gano(gana.map(nombre).join(` ${t.comun.y} `));
  const segundo = ranking.find((s) => s !== miSlot);
  const frase = empate
    ? t.final.fraseEmpate
    : gane
      ? t.final.fraseGane(nombre(segundo ?? miSlot), totales[miSlot] - (segundo ? totales[segundo] : 0))
      : t.final.frasePerdi(totales[ranking[0]] - totales[miSlot]);
  const miPuesto = puesto(miSlot);
  const emoji = empate ? "🤝" : gane ? "🏆" : (["🥈", "🥉"][miPuesto - 2] ?? "🎲");

  // Datos curiosos de la partida.
  const rondasGanadas = filas.filter((f) => ganadores(f.puntos, slots).includes(miSlot)).length;
  const mejor = filas.reduce((m, f) => (f.puntos[miSlot] > (m?.puntos[miSlot] ?? -1) ? f : m), filas[0]);
  const datos = [
    { icono: "🎯", valor: partida.ronda, texto: t.final.rondasJugadas(partida.ronda) },
    { icono: "🏅", valor: rondasGanadas, texto: t.final.rondasGanadas },
    { icono: "🔥", valor: mejor ? mejor.puntos[miSlot] : 0, texto: t.final.mejorRonda(mejor?.letra ?? null) },
  ];

  return (
    <section className="pointer-events-none grid items-center gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-8">
      {gane && <Confeti />}

      <div className="pointer-events-auto space-y-5">
        {/* Resultado */}
        <div className="relative animate-aparecer overflow-hidden rounded-4xl bg-primario p-6 text-center text-white shadow-[0_8px_0_var(--color-primario-oscuro)] sm:p-8 lg:py-12">
          <div aria-hidden className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-acento/50" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 size-56 rounded-full bg-cielo/25" />
          <div className="relative">
            <p className="text-xs font-extrabold tracking-widest text-white/75 uppercase">{t.final.terminada}</p>
            <p className="mt-3 text-6xl sm:text-7xl" aria-hidden>{emoji}</p>
            <p className="titulo mt-3 text-4xl wrap-break-word sm:text-5xl">{resultado}</p>
            <p className="mt-2 font-semibold text-white/85">{frase}</p>

            {/* Clasificación */}
            <ol className="mt-6 space-y-2 text-left">
              {ranking.map((s, i) => {
                const p = puesto(s);
                const primero = p === 1 && gana.includes(s);
                return (
                  <li
                    key={s}
                    style={{ animationDelay: `${0.25 + i * 0.07}s` }}
                    className={`flex animate-subir items-center gap-3 rounded-2xl px-3 py-2 ${
                      primero ? "bg-white text-tinta shadow-[0_5px_0_var(--color-cielo)]" : "bg-white/15 text-white"
                    } ${s === miSlot && !primero ? "ring-2 ring-white/60" : ""}`}
                  >
                    <span className="w-8 shrink-0 text-center font-display text-xl font-bold">
                      {MEDALLAS[p - 1] ?? t.final.puesto(p)}
                    </span>
                    <Avatar nombre={nombre(s)} slot={s} />
                    <span className="min-w-0 flex-1 truncate font-extrabold">
                      {s === miSlot ? t.comun.tu : nombre(s)} {primero && "👑"}
                    </span>
                    <span className="font-display text-3xl font-bold tabular-nums">{totales[s]}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>

      <div className="pointer-events-auto animate-subir space-y-4 [animation-delay:.2s]">
        <h2 className="etiqueta px-1">{t.final.marcador}</h2>
        <Historial respuestas={respuestas} letras={partida.letras} hastaRonda={partida.ronda} jugadores={jugadores} miSlot={miSlot} ids={ids} />

        {/* Datos */}
        <ul className="grid grid-cols-3 gap-3">
          {datos.map((d, i) => (
            <li
              key={i}
              style={{ animationDelay: `${0.1 + i * 0.08}s` }}
              className="animate-subir rounded-3xl border-2 border-borde bg-white px-2 py-3 text-center shadow-[0_4px_0_var(--color-borde)]"
            >
              <span aria-hidden className="text-2xl">{d.icono}</span>
              <span className="block font-display text-2xl font-bold text-primario tabular-nums">{d.valor}</span>
              <span className="block text-xs leading-tight font-bold text-tinta-suave">{d.texto}</span>
            </li>
          ))}
        </ul>

        <Link href="/" className="boton-principal w-full text-xl">{t.final.otra}</Link>
      </div>
    </section>
  );
}
