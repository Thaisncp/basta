"use client";

import { useState } from "react";
import type { Jugador, Slot } from "@/lib/tipos";
import { Avatar, Ficha } from "./Marca";

/** Sala de espera: compartir el enlace y empezar cuando estén los dos. */
function Espera({
  codigo,
  jugadores,
  onEmpezar,
}: {
  codigo: string;
  jugadores: Jugador[];
  onEmpezar: () => void;
}) {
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
        await navigator.share({ title: "¡Basta!", text: "Juguemos Basta", url: enlace });
        return;
      } catch {
        /* cancelado */
      }
    }
    copiar();
  }

  const listos = jugadores.length === 2;

  const j1 = jugadores.find((x) => x.slot === 1);
  const j2 = jugadores.find((x) => x.slot === 2);

  return (
    <section className="tarjeta animate-subir space-y-7 text-center sm:p-8!">
      <div className="space-y-3">
        <p className="etiqueta">Código de sala</p>
        <div className="flex justify-center gap-1.5 sm:gap-2" aria-label={`Código ${codigo}`}>
          {codigo.split("").map((c, i) => (
            <Ficha key={i} letra={c} tamano="sm" tono="blanco" className="sm:size-12! sm:text-2xl!" />
          ))}
        </div>
      </div>

      {/* Versus */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
        <Puesto j={j1} tono="primario" />
        <span className="grid size-11 place-items-center rounded-full bg-tinta font-display text-base font-bold text-white shadow-[0_3px_0_#000]">
          VS
        </span>
        <Puesto j={j2} tono="acento" />
      </div>

      <div className="space-y-2 text-left">
        <p className="etiqueta">Invita a tu rival</p>
        <div className="flex gap-2">
          <input
            readOnly
            value={enlace}
            aria-label="Enlace de la sala"
            className="campo min-w-0 flex-1 truncate bg-cielo-suave text-sm font-semibold text-tinta-suave"
            onFocus={(e) => e.target.select()}
          />
          <button onClick={compartir} className="boton-secundario shrink-0 px-4">
            {copiado ? "¡Copiado!" : "Compartir"}
          </button>
        </div>
      </div>

      <button
        disabled={!listos || empezando}
        onClick={() => { setEmpezando(true); onEmpezar(); }}
        className="boton-principal w-full text-xl"
      >
        {listos ? "¡Empezar partida!" : "Esperando al rival…"}
      </button>
    </section>
  );
}

function Puesto({ j, tono }: { j: Jugador | undefined; tono: "primario" | "acento" }) {
  return (
    <div
      className={`flex min-w-0 flex-col items-center gap-2 rounded-3xl border-2 px-2 py-4 sm:py-5 ${
        j ? (tono === "primario" ? "border-primario/25 bg-primario-suave" : "border-acento/30 bg-acento-suave") : "border-dashed border-borde-fuerte"
      }`}
    >
      {j ? (
        <span className="animate-aparecer"><Avatar nombre={j.nombre} tono={tono} grande /></span>
      ) : (
        <span aria-hidden className="grid size-16 animate-pulse place-items-center rounded-full bg-cielo-suave font-display text-3xl text-cielo-oscuro sm:size-20">
          ?
        </span>
      )}
      <span className={`max-w-full truncate px-1 font-display text-lg font-semibold ${j ? "" : "text-tinta-suave"}`}>
        {j ? j.nombre : "Esperando…"}
      </span>
    </div>
  );
}

/** Formulario para entrar a una sala (o recuperar tu lugar si ya estabas). */
function Entrar({
  jugadores,
  nombreInicial,
  enCurso,
  onEntrar,
  onSoyYo,
}: {
  jugadores: Jugador[];
  nombreInicial: string;
  enCurso: boolean;
  onEntrar: (nombre: string) => void;
  onSoyYo: (slot: Slot) => void;
}) {
  const [nombre, setNombre] = useState(nombreInicial);
  const llena = jugadores.length >= 2;

  if (llena || enCurso) {
    return (
      <section className="tarjeta animate-subir space-y-4 text-center">
        <p className="titulo text-2xl">Esta partida ya está llena</p>
        <p className="text-tinta-suave">Si eres uno de ellos y cambiaste de navegador, elige quién eres:</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          {jugadores.map((j) => (
            <button key={j.slot} onClick={() => onSoyYo(j.slot)} className="boton-secundario py-2">
              <Avatar nombre={j.nombre} tono={j.slot === 1 ? "primario" : "acento"} />
              <span className="truncate">Soy {j.nombre}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <form
      className="tarjeta animate-subir space-y-5 sm:p-8!"
      onSubmit={(e) => { e.preventDefault(); if (nombre.trim()) onEntrar(nombre.trim()); }}
    >
      <div className="flex items-center gap-3">
        {jugadores[0] && <Avatar nombre={jugadores[0].nombre} grande />}
        <p className="titulo text-2xl">
          {jugadores[0] ? <><span className="text-primario">{jugadores[0].nombre}</span> te reta a jugar</> : "Entra a la sala"}
        </p>
      </div>
      <label className="block space-y-1.5">
        <span className="etiqueta">Tu nombre</span>
        <input
          autoFocus
          maxLength={30}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Escribe tu nombre"
          autoComplete="nickname"
          className="campo"
        />
      </label>
      <button disabled={!nombre.trim()} className="boton-principal w-full">¡Acepto el reto!</button>
    </form>
  );
}

Espera.Entrar = Entrar;
export default Espera;
