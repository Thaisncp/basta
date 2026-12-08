"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { crearPartida } from "@/lib/acciones";
import { guardarNombre, guardarSlot, leerNombre } from "@/lib/local";
import { supabaseConfigurado } from "@/lib/supabase";
import { CATEGORIAS } from "@/lib/config";
import { Ficha } from "@/components/Marca";
import { FichasFondo } from "@/components/FichasFondo";

const TITULO = [
  { letra: "B", tono: "primario", giro: "-6deg" },
  { letra: "A", tono: "acento", giro: "4deg" },
  { letra: "S", tono: "cielo", giro: "-3deg" },
  { letra: "T", tono: "acento", giro: "5deg" },
  { letra: "A", tono: "primario", giro: "-4deg" },
] as const;

const PASOS = [
  { icono: "🔗", texto: "Crea una sala y comparte el enlace" },
  { icono: "🎲", texto: "Sale una letra al azar" },
  { icono: "✋", texto: "Llena todo y grita ¡Basta!" },
];

export default function Inicio() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [codigo, setCodigo] = useState("");
  const [creando, setCreando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Se lee después de hidratar para que el HTML del servidor y del cliente coincidan.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setNombre(leerNombre()), []);

  async function crear(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) return;
    setCreando(true);
    setError(null);
    try {
      guardarNombre(nombre.trim());
      const c = await crearPartida(nombre.trim());
      guardarSlot(c, 1);
      router.push(`/sala/${c}`);
    } catch (err) {
      console.error(err);
      setError("No se pudo crear la partida. Revisa tu conexión.");
      setCreando(false);
    }
  }

  function unirse(e: React.FormEvent) {
    e.preventDefault();
    const c = codigo.trim().toUpperCase();
    if (c) router.push(`/sala/${c}`);
  }

  return (
    <div className="relative isolate flex flex-1 flex-col overflow-hidden">
      <FichasFondo />

      <main className="pointer-events-none mx-auto grid w-full max-w-6xl flex-1 content-center items-center gap-8 [&>*]:pointer-events-auto px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.15fr_1fr] lg:gap-x-16 lg:gap-y-8">
        {/* Presentación */}
        <section className="text-center lg:self-end lg:text-left">
          <h1 className="sr-only">¡Basta!</h1>
          <div className="flex justify-center gap-2 sm:gap-3 lg:justify-start" aria-hidden>
            {TITULO.map((t, i) => (
              <Ficha
                key={i}
                letra={t.letra}
                tamano="titulo"
                tono={t.tono}
                className="animate-aparecer"
                style={{ "--giro": t.giro, animationDelay: `${0.08 * i}s` } as React.CSSProperties}
              />
            ))}
          </div>

          <p className="titulo mt-8 animate-subir text-3xl text-tinta [animation-delay:.35s] sm:text-5xl">
            ¡Párame la mano,
            <br className="hidden sm:block" /> <span className="text-acento">en línea!</span>
          </p>
          <p className="mx-auto mt-3 max-w-md animate-subir text-lg text-tinta-suave [animation-delay:.45s] lg:mx-0">
            El clásico juego de palabras, ahora contra tus amigos desde el celular o la compu.
          </p>
        </section>

        {/* Formularios */}
        <section className="mx-auto w-full max-w-md animate-subir [animation-delay:.3s] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-none">
          {!supabaseConfigurado && (
            <p className="mb-4 rounded-2xl border-2 border-alto/30 bg-alto/5 px-4 py-3 text-sm font-semibold text-alto">
              Falta configurar Supabase (<code>NEXT_PUBLIC_SUPABASE_URL</code> y <code>NEXT_PUBLIC_SUPABASE_KEY</code>).
            </p>
          )}

          <div className="tarjeta space-y-6 sm:p-8!">
            <form onSubmit={crear} className="space-y-4">
              <h2 className="titulo text-2xl">¿Listo para jugar?</h2>
              <label className="block space-y-2">
                <span className="etiqueta">Tu nombre</span>
                <input
                  maxLength={30}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Escribe tu nombre"
                  autoComplete="nickname"
                  className="campo"
                />
              </label>
              <button disabled={!nombre.trim() || creando || !supabaseConfigurado} className="boton-principal w-full">
                {creando ? "Creando sala…" : "Crear partida"}
              </button>
              {error && <p className="text-sm font-semibold text-alto">{error}</p>}
            </form>

            <div className="flex items-center gap-3 etiqueta">
              <span className="h-0.5 flex-1 rounded bg-borde" />o únete con un código<span className="h-0.5 flex-1 rounded bg-borde" />
            </div>

            <form onSubmit={unirse} className="flex gap-2">
              <input
                aria-label="Código de sala"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                maxLength={8}
                placeholder="ABC23"
                autoCapitalize="characters"
                autoComplete="off"
                className="campo min-w-0 flex-1 text-center font-display tracking-[0.35em] uppercase"
              />
              <button disabled={!codigo.trim()} className="boton-secundario px-5">Unirme</button>
            </form>
          </div>
        </section>

        <div className="space-y-6 lg:col-start-1 lg:row-start-2 lg:self-start">
          <ol className="mx-auto grid w-full max-w-md animate-subir gap-3 text-left [animation-delay:.55s] sm:max-w-xl sm:grid-cols-3 lg:mx-0">
            {PASOS.map((p, i) => (
              <li key={i} className="flex items-center gap-3 rounded-2xl border-2 border-borde bg-white/80 px-3 py-2.5 backdrop-blur sm:flex-col sm:items-start sm:gap-2 sm:py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cielo-suave text-xl">{p.icono}</span>
                <span className="text-sm leading-snug font-bold">{p.texto}</span>
              </li>
            ))}
          </ol>

          <ul className="hidden flex-wrap gap-2 lg:flex">
            {CATEGORIAS.map((c) => (
              <li key={c.id} className="rounded-full bg-acento-suave px-3 py-1 text-sm font-bold text-acento-oscuro">
                {c.icono} {c.nombre}
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
