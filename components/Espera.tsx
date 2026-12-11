"use client";

import { useState } from "react";
import { MAX_JUGADORES, MIN_JUGADORES } from "@/lib/config";
import type { Jugador, Slot } from "@/lib/tipos";
import { Avatar, Ficha } from "./Marca";
import { useIdioma } from "@/lib/idioma";

/** Sala de espera: compartir el enlace y empezar cuando haya al menos dos jugadores. */
function Espera({
  codigo,
  jugadores,
  miSlot,
  onEmpezar,
}: {
  codigo: string;
  jugadores: Jugador[];
  miSlot: Slot;
  onEmpezar: () => void;
}) {
  const { t } = useIdioma();
  const [enlace] = useState(() => (typeof window === "undefined" ? "" : window.location.href));
  const [copiado, setCopiado] = useState(false);
  const [empezando, setEmpezando] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* sin portapapeles: el enlace queda visible para copiarlo a mano */
    }
  }

  async function compartir() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "¡Basta!", text: t.espera.compartirTexto, url: enlace });
        return;
      } catch {
        /* cancelado */
      }
    }
    copiar();
  }

  const ordenados = [...jugadores].sort((a, b) => a.slot - b.slot);
  const listos = jugadores.length >= MIN_JUGADORES;
  const libres = MAX_JUGADORES - jugadores.length;

  return (
    <section className="tarjeta animate-subir space-y-6 text-center sm:p-8!">
      <div className="space-y-3">
        <p className="etiqueta">{t.espera.codigo}</p>
        <div className="flex justify-center gap-1.5 sm:gap-2" aria-label={`${t.espera.codigo}: ${codigo}`}>
          {codigo.split("").map((c, i) => (
            <Ficha key={i} letra={c} tamano="sm" tono="blanco" className="sm:size-12! sm:text-2xl!" />
          ))}
        </div>
      </div>

      {/* Jugadores en la sala */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="etiqueta">{t.comun.jugadores}</p>
          <span className="rounded-full bg-cielo-suave px-2.5 py-0.5 font-display text-sm font-semibold text-primario">
            {t.espera.cupos(jugadores.length, MAX_JUGADORES)}
          </span>
        </div>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
          {ordenados.map((j) => (
            <li
              key={j.slot}
              className={`flex min-w-0 animate-aparecer flex-col items-center gap-1.5 rounded-2xl border-2 px-1.5 py-3 ${
                j.slot === miSlot ? "border-primario/30 bg-primario-suave" : "border-borde bg-white"
              }`}
            >
              <Avatar nombre={j.nombre} slot={j.slot} />
              <span className="max-w-full truncate px-1 text-sm font-extrabold">
                {j.slot === miSlot ? t.comun.tu : j.nombre}
              </span>
            </li>
          ))}
          {libres > 0 && (
            <li className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed border-borde-fuerte px-1.5 py-3">
              <span aria-hidden className="grid size-10 animate-pulse place-items-center rounded-full bg-cielo-suave font-display text-lg text-cielo-oscuro">
                ?
              </span>
              <span className="text-sm font-bold text-tinta-suave">{t.espera.esperando}</span>
            </li>
          )}
        </ul>
      </div>

      <div className="space-y-2 text-left">
        <p className="etiqueta">{t.espera.invita}</p>
        <div className="flex gap-2">
          <input
            readOnly
            value={enlace}
            aria-label={t.espera.enlace}
            className="campo min-w-0 flex-1 truncate bg-cielo-suave text-sm font-semibold text-tinta-suave"
            onFocus={(e) => e.target.select()}
          />
          <button onClick={compartir} className="boton-secundario shrink-0 px-4">
            {copiado ? t.espera.copiado : t.espera.compartir}
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <button
          disabled={!listos || empezando}
          onClick={() => { setEmpezando(true); onEmpezar(); }}
          className="boton-principal w-full text-xl"
        >
          {listos ? t.espera.empezar : t.espera.esperandoRival}
        </button>
        <p className="text-sm font-semibold text-tinta-suave">
          {listos ? t.espera.listosTexto : t.espera.minimo(MIN_JUGADORES)}
        </p>
      </div>
    </section>
  );
}

/** Formulario para entrar a una sala (o recuperar tu lugar si ya estabas). */
function Entrar({
  jugadores,
  nombreInicial,
  enCurso,
  cerrada,
  onEntrar,
  onSoyYo,
}: {
  jugadores: Jugador[];
  nombreInicial: string;
  enCurso: boolean;
  cerrada: boolean;
  onEntrar: (nombre: string) => void;
  onSoyYo: (slot: Slot) => void;
}) {
  const { t } = useIdioma();
  const [nombre, setNombre] = useState(nombreInicial);
  const ordenados = [...jugadores].sort((a, b) => a.slot - b.slot);
  const anfitrion = ordenados[0];

  const soyYo = ordenados.length > 0 && (
    <div className="flex flex-wrap justify-center gap-2">
      {ordenados.map((j) => (
        <button key={j.slot} type="button" onClick={() => onSoyYo(j.slot)} className="boton-secundario min-h-0 gap-2 py-1.5 pr-4 pl-1.5 text-base">
          <Avatar nombre={j.nombre} slot={j.slot} tamano="sm" />
          <span className="max-w-32 truncate">{t.espera.soy(j.nombre)}</span>
        </button>
      ))}
    </div>
  );

  if (cerrada || jugadores.length >= MAX_JUGADORES) {
    return (
      <section className="tarjeta animate-subir space-y-4 text-center">
        <p className="titulo text-2xl">{t.espera.llena}</p>
        <p className="text-tinta-suave">{t.espera.cambiasteNavegador}</p>
        {soyYo}
      </section>
    );
  }

  return (
    <form
      className="tarjeta animate-subir space-y-5 sm:p-8!"
      onSubmit={(e) => { e.preventDefault(); if (nombre.trim()) onEntrar(nombre.trim()); }}
    >
      <div className="flex items-center gap-3">
        {anfitrion && <Avatar nombre={anfitrion.nombre} slot={anfitrion.slot} tamano="lg" />}
        <div className="min-w-0">
          <p className="titulo text-2xl">
            {anfitrion ? <><span className="text-primario">{anfitrion.nombre}</span> {t.espera.teReta}</> : t.espera.entraSala}
          </p>
          {ordenados.length > 1 && (
            <div className="mt-2 flex -space-x-2">
              {ordenados.slice(1).map((j) => (
                <span key={j.slot} title={j.nombre} className="rounded-full ring-2 ring-white">
                  <Avatar nombre={j.nombre} slot={j.slot} tamano="sm" />
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      {enCurso && (
        <p className="rounded-2xl bg-acento-suave px-3 py-2 text-sm font-bold text-acento-oscuro">⏱️ {t.espera.enCurso}</p>
      )}
      <label className="block space-y-1.5">
        <span className="etiqueta">{t.inicio.tuNombre}</span>
        <input
          autoFocus
          maxLength={30}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder={t.inicio.escribeNombre}
          autoComplete="nickname"
          className="campo"
        />
      </label>
      <button disabled={!nombre.trim()} className="boton-principal w-full">{t.espera.acepto}</button>

      {ordenados.length > 0 && (
        <div className="space-y-2 border-t-2 border-borde pt-4 text-center">
          <p className="text-sm font-semibold text-tinta-suave">{t.espera.yaEstabas}</p>
          {soyYo}
        </div>
      )}
    </form>
  );
}

Espera.Entrar = Entrar;
export default Espera;
