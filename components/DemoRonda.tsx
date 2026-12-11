"use client";

import { useEffect, useState } from "react";
import { PUNTOS, verCategoria } from "@/lib/config";
import { useIdioma } from "@/lib/idioma";
import { Ficha } from "./Marca";
import Puntos from "./Puntos";

// Ronda de ejemplo que se juega sola: sale la letra, se llenan las casillas, ¡Basta! y puntos.
const FILAS = [
  { id: "nombre", valor: "María", puntos: PUNTOS.unica, igual: false },
  { id: "ciudad", valor: "Madrid", puntos: PUNTOS.repetida, igual: true },
  { id: "fruta", valor: "Mango", puntos: PUNTOS.unica, igual: false },
];
const LETRAS_SORTEO = ["R", "D", "T", "P", "L"];
const FASES = 8; // 0 sorteo · 1-3 casillas · 4 ¡Basta! · 5-7 puntos
const FINAL = FASES - 1;

export default function DemoRonda() {
  const { idioma, t } = useIdioma();
  // Empieza en el estado final (igual en servidor y cliente) y luego se repite en bucle.
  const [fase, setFase] = useState(FINAL);
  const [giro, setGiro] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setFase((f) => (f + 1) % FASES), 1100);
    return () => clearInterval(id);
  }, []);

  // Mientras se sortea, la letra cambia rápido.
  useEffect(() => {
    if (fase !== 0) return;
    const id = setInterval(() => setGiro((g) => g + 1), 120);
    return () => clearInterval(id);
  }, [fase]);

  const paso = fase === 0 ? 0 : fase < 4 ? 1 : 2;
  const total = FILAS.reduce((s, f) => s + f.puntos, 0);

  return (
    <div className="tarjeta p-5!">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="etiqueta">{t.inicio.comoSeJuega}</h2>
        {fase >= 4 ? (
          <span aria-hidden className="flex items-center gap-2">
            {fase >= 5 && (
              <span className="animate-aparecer rounded-full bg-tinta px-2.5 py-1 text-xs font-extrabold text-white">
                {t.historial.total} {total}
              </span>
            )}
            <span className="rotate-[-6deg] animate-aparecer rounded-xl bg-alto px-3 py-1 font-display text-base font-bold text-white shadow-[0_3px_0_var(--color-alto-oscuro)] [--giro:-6deg]">
              {t.comun.botonBasta}
            </span>
          </span>
        ) : (
          <span className="flex items-center gap-1.5 rounded-full bg-acento-suave px-2.5 py-1 text-xs font-extrabold text-acento-oscuro">
            <span className="size-2 animate-pulse rounded-full bg-acento" /> {t.inicio.ejemplo}
          </span>
        )}
      </div>

      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-4">
        <Ficha
          letra={fase === 0 ? LETRAS_SORTEO[giro % LETRAS_SORTEO.length] : "M"}
          tamano="md"
          tono={fase === 0 ? "cielo" : "primario"}
          className={fase === 0 ? "rotate-6" : "-rotate-3"}
        />

        <ul className="grid grid-cols-3 gap-3">
          {FILAS.map((f, i) => {
            const cat = verCategoria({ id: f.id }, idioma);
            const lleno = fase === 0 ? false : fase > i;
            return (
              <li
                key={f.id}
                className={`flex min-w-0 items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 transition-colors duration-300 ${
                  lleno ? "border-acento bg-acento-suave" : "border-borde bg-white"
                }`}
              >
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-xl">{cat.icono}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-extrabold tracking-wide text-tinta-suave uppercase">
                    {cat.nombre}
                  </span>
                  {lleno ? (
                    <span key={fase === i + 1 ? "nuevo" : "fijo"} className="block animate-subir font-display text-xl leading-tight font-medium">
                      {f.valor}
                    </span>
                  ) : (
                    <span className="block font-display text-xl leading-tight text-tinta-suave/30">M…</span>
                  )}
                </span>
                {fase >= 5 ? (
                  <span className="flex animate-aparecer flex-col items-end gap-1">
                    <Puntos valor={f.puntos} />
                    {f.igual && (
                      <span className="rounded-full bg-cielo px-2 py-0.5 text-[10px] leading-none font-extrabold whitespace-nowrap text-tinta">
                        {t.revision.repetida}
                      </span>
                    )}
                  </span>
                ) : (
                  lleno && (
                    <span aria-hidden className="grid size-6 animate-aparecer place-items-center rounded-full bg-acento text-xs font-black text-white">
                      ✓
                    </span>
                  )
                )}
              </li>
            );
          })}
        </ul>

        {/* Pasos, alineados bajo las respuestas y resaltando el que se está viendo */}
        <ol className="col-start-2 grid grid-cols-3 gap-3 border-t-2 border-borde pt-4">
        {t.reglas.pasos.map((p, i) => (
          <li
            key={i}
            className={`flex items-center justify-center gap-2 rounded-2xl px-2 py-2 text-sm leading-tight font-bold transition duration-300 ${
              paso === i ? "bg-primario text-white shadow-[0_3px_0_var(--color-primario-oscuro)]" : "text-tinta-suave"
            }`}
          >
            <span aria-hidden className="text-base">{p.icono}</span>
            {p.titulo}
          </li>
        ))}
        </ol>
      </div>
    </div>
  );
}
