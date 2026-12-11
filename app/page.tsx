"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { crearPartida } from "@/lib/acciones";
import { guardarConfig, guardarNombre, guardarSlot, leerConfig, leerNombre } from "@/lib/local";
import { supabaseConfigurado } from "@/lib/supabase";
import { CONFIG_BASE, verCategoria, type ConfigPartida } from "@/lib/config";
import { useIdioma } from "@/lib/idioma";
import { FichasFondo } from "@/components/FichasFondo";
import TituloBasta from "@/components/TituloBasta";
import SelectorIdioma from "@/components/SelectorIdioma";
import DemoRonda from "@/components/DemoRonda";
import { VentanaPersonalizar } from "@/components/Personalizar";

type Pestana = "crear" | "unirme";

export default function Inicio() {
  const router = useRouter();
  const { idioma, t } = useIdioma();
  const [pestana, setPestana] = useState<Pestana>("crear");
  const [nombre, setNombre] = useState("");
  const [codigo, setCodigo] = useState("");
  const [config, setConfig] = useState<ConfigPartida>(CONFIG_BASE);
  const [verOpciones, setVerOpciones] = useState(false);
  const [creando, setCreando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Se lee después de hidratar para que el HTML del servidor y del cliente coincidan.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setNombre(leerNombre());
    setConfig(leerConfig());
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  async function crear(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) return;
    setCreando(true);
    setError(null);
    try {
      guardarNombre(nombre.trim());
      guardarConfig(config);
      const c = await crearPartida(nombre.trim(), config);
      guardarSlot(c, 1);
      router.push(`/sala/${c}`);
    } catch (err) {
      console.error(err);
      setError(t.inicio.errorCrear);
      setCreando(false);
    }
  }

  function unirse(e: React.FormEvent) {
    e.preventDefault();
    const c = codigo.trim().toUpperCase();
    if (c) router.push(`/sala/${c}`);
  }

  const categorias = config.categorias.map((c) => verCategoria(c, idioma));

  return (
    <div className="relative isolate flex flex-1 flex-col overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 hidden overflow-hidden lg:block">
        <div className="absolute top-[18%] left-[12%] size-[34rem] rounded-full bg-cielo/25 blur-3xl" />
        <div className="absolute top-[10%] right-[10%] size-[30rem] rounded-full bg-primario/10 blur-3xl" />
        <div className="absolute bottom-[-10%] left-[40%] size-[26rem] rounded-full bg-acento/15 blur-3xl" />
      </div>
      <FichasFondo />
      <div className="absolute top-6 right-8 z-10 hidden lg:block">
        <SelectorIdioma />
      </div>

      <main className="pointer-events-none mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 2xl:max-w-7xl content-start [&>*]:pointer-events-auto lg:grid-cols-[1.1fr_1fr] lg:content-center lg:items-center lg:gap-x-16 lg:gap-y-10 2xl:gap-x-24 lg:px-6 lg:pt-24 lg:pb-28">
        {/* Presentación: en el celular es una cabecera azul; en la compu, la columna izquierda. */}
        <section className="relative overflow-hidden rounded-b-[2.5rem] bg-linear-to-br from-primario via-primario to-acento px-5 pt-5 pb-20 text-center text-white sm:px-8 sm:pb-24 lg:overflow-visible lg:rounded-none lg:bg-none lg:p-0 lg:text-left lg:text-tinta">
          {/* Puntos decorativos del fondo azul */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-15 [background-image:radial-gradient(white_1.5px,transparent_1.5px)] [background-size:18px_18px] lg:hidden"
          />
          <div className="relative flex items-center justify-end lg:hidden">
            <SelectorIdioma />
          </div>

          <h1 className="sr-only">¡Basta!</h1>
          <TituloBasta
            tonos={["blanco", "cielo", "blanco", "cielo", "blanco"]}
            className="relative mt-6 justify-center sm:mt-4 lg:hidden"
          />
          <TituloBasta
            tonos={["primario", "acento", "cielo", "acento", "primario"]}
            className="hidden justify-start lg:flex"
          />

          <p className="titulo relative mt-7 animate-subir text-[1.75rem] leading-tight [animation-delay:.35s] sm:text-4xl lg:mt-8 lg:text-5xl 2xl:text-6xl">
            {t.inicio.lema1}
            <br className="hidden sm:block" /> <span className="text-cielo lg:text-acento">{t.inicio.lema2}</span>
          </p>
          <p className="relative mx-auto mt-3 max-w-md animate-subir text-base text-white/85 [animation-delay:.45s] sm:text-lg lg:mx-0 lg:text-tinta-suave">
            {t.inicio.descripcion}
          </p>
        </section>

        {/* Tarjeta para crear o entrar: en el celular se monta sobre la cabecera. */}
        <section className="relative z-10 mx-auto -mt-14 w-full max-w-md animate-subir px-4 [animation-delay:.3s] sm:-mt-16 sm:max-w-lg lg:col-start-2 lg:row-start-1 lg:mt-0 lg:max-w-none lg:px-0">
          {!supabaseConfigurado && (
            <p className="mb-4 rounded-2xl border-2 border-alto/30 bg-white px-4 py-3 text-sm font-semibold text-alto">
              {t.inicio.faltaSupabase} (<code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_KEY</code>).
            </p>
          )}

          <div className="tarjeta p-4! sm:p-6!">
            {/* Pestañas */}
            <div role="tablist" className="mb-5 grid grid-cols-2 rounded-2xl bg-cielo-suave p-1">
              {(["crear", "unirme"] as const).map((p) => (
                <button
                  key={p}
                  role="tab"
                  type="button"
                  aria-selected={pestana === p}
                  onClick={() => setPestana(p)}
                  className={`rounded-xl px-2 py-2.5 font-display text-base font-semibold transition sm:text-lg ${
                    pestana === p ? "bg-white text-primario shadow-[0_3px_0_var(--color-borde-fuerte)]" : "text-tinta-suave hover:text-tinta"
                  }`}
                >
                  {p === "crear" ? `🎲 ${t.inicio.pestanaCrear}` : `🔑 ${t.inicio.pestanaUnirme}`}
                </button>
              ))}
            </div>

            {pestana === "crear" ? (
              <form onSubmit={crear} className="space-y-4">
                <label className="block space-y-2">
                  <span className="etiqueta">{t.inicio.tuNombre}</span>
                  <input
                    maxLength={30}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder={t.inicio.escribeNombre}
                    autoComplete="nickname"
                    className="campo"
                  />
                </label>

                {/* Opciones de la partida */}
                <div className="overflow-hidden rounded-2xl border-2 border-borde">
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setVerOpciones(true)}
                    className="flex w-full items-center gap-3 bg-cielo-suave/70 px-4 py-3 text-left transition hover:bg-cielo-suave"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-xl shadow-[0_2px_0_var(--color-borde-fuerte)]">
                      ⚙️
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg leading-tight font-semibold">{t.config.personalizar}</span>
                      <span className="block text-sm leading-snug text-tinta-suave">
                        {t.config.resumen(config.categorias.length, config.rondas)}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full border-2 border-borde-fuerte bg-white px-3 py-1 text-sm font-bold text-primario">
                      <span aria-hidden className="min-[400px]:hidden">✏️</span>
                      <span className="max-[399px]:sr-only">{t.config.cambiar}</span>
                    </span>
                  </button>

                  <ul className="flex flex-wrap gap-1.5 border-t-2 border-borde px-4 py-3">
                    {categorias.map((c) => (
                      <li key={c.id} className="rounded-full bg-acento-suave px-2.5 py-0.5 text-xs font-bold text-acento-oscuro">
                        {c.icono} {c.nombre}
                      </li>
                    ))}
                  </ul>
                </div>

                <button disabled={!nombre.trim() || creando || !supabaseConfigurado} className="boton-principal w-full">
                  {creando ? t.inicio.creando : t.inicio.crear}
                </button>
                {error && <p className="text-sm font-semibold text-alto">{error}</p>}
              </form>
            ) : (
              <form onSubmit={unirse} className="space-y-4">
                <p className="text-tinta-suave">{t.inicio.unirseTexto}</p>
                <label className="block space-y-2">
                  <span className="etiqueta">{t.inicio.codigoSala}</span>
                  <input
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                    maxLength={8}
                    placeholder="ABC23"
                    autoCapitalize="characters"
                    autoComplete="off"
                    autoFocus
                    className="campo text-center font-display text-2xl! tracking-[0.35em] uppercase"
                  />
                </label>
                <button disabled={!codigo.trim()} className="boton-principal w-full">
                  {t.inicio.unirme}
                </button>
              </form>
            )}
          </div>
        </section>

        {/* Cómo se juega */}
        <section className="mx-auto w-full max-w-md animate-subir px-4 pt-6 pb-8 [animation-delay:.55s] sm:max-w-lg lg:col-span-2 lg:row-start-2 lg:max-w-none lg:px-0 lg:pt-0 lg:pb-0">
          {/* En la compu: una ronda de ejemplo animada. En el celular: los pasos, compactos. */}
          <div className="hidden lg:block">
            <DemoRonda />
          </div>
          <h2 className="etiqueta mb-3 text-center lg:hidden">{t.inicio.comoSeJuega}</h2>
          <ol className="grid grid-cols-3 gap-2 sm:gap-3 lg:hidden">
            {t.inicio.pasos.map((p, i) => (
              <li
                key={i}
                className="relative flex flex-col items-center gap-2 rounded-2xl border-2 border-borde bg-white/85 px-2 py-3 text-center backdrop-blur sm:items-start sm:px-3 sm:text-left"
              >
                <span className="absolute -top-2.5 -left-1.5 grid size-6 place-items-center rounded-full bg-primario font-display text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cielo-suave text-xl">{p.icono}</span>
                <span className="text-xs leading-snug font-bold sm:text-sm">{p.texto}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>

      {/* Fuera de los formularios: la ventana tiene su propio formulario (categoría propia). */}
      <VentanaPersonalizar
        abierta={verOpciones}
        config={config}
        onCambiar={setConfig}
        onCerrar={() => setVerOpciones(false)}
      />
    </div>
  );
}
