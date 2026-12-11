"use client";

import Link from "next/link";
import { configDe } from "@/lib/config";
import { useIdioma } from "@/lib/idioma";
import { historial } from "@/lib/puntaje";
import type { Partida, Respuesta, Slot } from "@/lib/tipos";
import Historial from "./Historial";
import { Avatar, Confeti } from "./Marca";

export default function Final({
  partida,
  respuestas,
  miSlot,
  nombres,
}: {
  partida: Partida;
  respuestas: Respuesta[];
  miSlot: Slot;
  nombres: Record<Slot, string>;
}) {
  const { t } = useIdioma();
  const ids = configDe(partida).categorias.map((c) => c.id);
  const { totales, filas } = historial(respuestas, partida.letras, partida.ronda, ids);
  const rivalSlot: Slot = miSlot === 1 ? 2 : 1;
  const empate = totales[miSlot] === totales[rivalSlot];
  const gane = totales[miSlot] > totales[rivalSlot];
  const ganador: Slot | null = empate ? null : gane ? miSlot : rivalSlot;
  const resultado = empate ? t.final.empate : gane ? t.final.ganaste : t.final.gano(nombres[rivalSlot]);
  const frase = empate
    ? t.final.fraseEmpate
    : gane
      ? t.final.fraseGane(nombres[rivalSlot], totales[miSlot] - totales[rivalSlot])
      : t.final.frasePerdi(totales[rivalSlot] - totales[miSlot]);

  // Datos curiosos de la partida.
  const rondasGanadas = (s: Slot) => filas.filter((f) => f.puntos[s] > f.puntos[s === 1 ? 2 : 1]).length;
  const mejor = filas.reduce((m, f) => (f.puntos[miSlot] > (m?.puntos[miSlot] ?? -1) ? f : m), filas[0]);
  const datos = [
    { icono: "🎯", valor: partida.ronda, texto: t.final.rondasJugadas(partida.ronda) },
    { icono: "🏅", valor: rondasGanadas(miSlot), texto: t.final.rondasGanadas },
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
            <p className="mt-3 text-6xl sm:text-7xl" aria-hidden>{empate ? "🤝" : gane ? "🏆" : "🥈"}</p>
            <p className="titulo mt-3 text-4xl wrap-break-word sm:text-5xl">{resultado}</p>
            <p className="mt-2 font-semibold text-white/85">{frase}</p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {([miSlot, rivalSlot] as Slot[]).map((s) => (
                <div
                  key={s}
                  className={`flex flex-col items-center gap-1.5 rounded-3xl px-3 py-4 ${
                    ganador === s ? "bg-white text-tinta shadow-[0_5px_0_var(--color-cielo)]" : "bg-white/15 text-white"
                  }`}
                >
                  <Avatar nombre={nombres[s]} tono={s === miSlot ? "primario" : "acento"} />
                  <p className="max-w-full truncate text-sm font-extrabold">
                    {s === miSlot ? t.comun.tu : nombres[s]} {ganador === s && "👑"}
                  </p>
                  <p className="font-display text-4xl font-bold tabular-nums sm:text-5xl">{totales[s]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-auto animate-subir space-y-4 [animation-delay:.2s]">
        <h2 className="etiqueta px-1">{t.final.marcador}</h2>
        <Historial respuestas={respuestas} letras={partida.letras} hastaRonda={partida.ronda} nombres={nombres} miSlot={miSlot} ids={ids} />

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
