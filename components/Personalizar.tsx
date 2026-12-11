"use client";

import { useEffect, useRef, useState } from "react";
import {
  CATALOGO,
  CONFIG_BASE,
  ICONO_PROPIA,
  MAX_CATEGORIAS,
  MAX_NOMBRE_CATEGORIA,
  MIN_CATEGORIAS,
  OPCIONES_RONDAS,
  type ConfigPartida,
} from "@/lib/config";
import { normalizar } from "@/lib/puntaje";
import { useIdioma } from "@/lib/idioma";

/** Opciones de la partida: categorías (del catálogo o propias), rondas, regla y letras. */
export default function Personalizar({
  config,
  onCambiar,
}: {
  config: ConfigPartida;
  onCambiar: (c: ConfigPartida) => void;
}) {
  const { idioma, t } = useIdioma();
  const [propia, setPropia] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  const elegidas = config.categorias;
  const llenas = elegidas.length >= MAX_CATEGORIAS;
  const propias = elegidas.filter((c) => !CATALOGO.some((x) => x.id === c.id));
  const cambiar = (c: Partial<ConfigPartida>) => onCambiar({ ...config, ...c });

  function alternar(id: string) {
    setAviso(null);
    if (elegidas.some((c) => c.id === id)) {
      if (elegidas.length <= MIN_CATEGORIAS) return setAviso(t.config.minimo(MIN_CATEGORIAS));
      cambiar({ categorias: elegidas.filter((c) => c.id !== id) });
    } else {
      if (llenas) return setAviso(t.config.maximo(MAX_CATEGORIAS));
      cambiar({ categorias: [...elegidas, { id }] });
    }
  }

  function agregar(e: React.FormEvent) {
    e.preventDefault();
    const nombre = propia.trim().replace(/\s+/g, " ");
    if (!nombre) return;
    if (llenas) return setAviso(t.config.maximo(MAX_CATEGORIAS));
    // No se puede repetir ni una propia ni una del catálogo (en cualquier idioma).
    const clave = normalizar(nombre);
    const repetida =
      propias.some((c) => normalizar(c.nombre ?? "") === clave) ||
      CATALOGO.some((x) => normalizar(x.es) === clave || normalizar(x.en) === clave);
    if (repetida) return setAviso(t.config.repetida);
    // Id estable para esta partida: el siguiente número libre.
    const usados = elegidas.map((c) => Number(c.id.match(/^propia-(\d+)$/)?.[1] ?? 0));
    const id = `propia-${Math.max(0, ...usados) + 1}`;
    cambiar({ categorias: [...elegidas, { id, nombre }] });
    setPropia("");
    setAviso(null);
  }

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-8">
      {/* Categorías */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 className="etiqueta">{t.config.categorias}</h3>
          <span className={`text-xs font-bold ${elegidas.length >= MAX_CATEGORIAS ? "text-alto" : "text-tinta-suave"}`}>
            {t.config.elegidas(elegidas.length, MIN_CATEGORIAS, MAX_CATEGORIAS)}
          </span>
        </div>

        <ul className="flex flex-wrap gap-1.5">
          {CATALOGO.map((c) => {
            const activa = elegidas.some((x) => x.id === c.id);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={activa}
                  onClick={() => alternar(c.id)}
                  className={`rounded-full border-2 px-3 py-1 text-sm font-bold transition active:scale-95 ${
                    activa
                      ? "border-acento bg-acento text-white shadow-[0_3px_0_var(--color-acento-borde)]"
                      : "border-borde bg-white text-tinta-suave hover:border-cielo hover:text-tinta"
                  }`}
                >
                  <span aria-hidden>{c.icono}</span> {c[idioma]}
                </button>
              </li>
            );
          })}
          {propias.map((c) => (
            <li key={c.id}>
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-primario bg-primario py-1 pr-1 pl-3 text-sm font-bold text-white shadow-[0_3px_0_var(--color-primario-oscuro)]">
                <span aria-hidden>{ICONO_PROPIA}</span> {c.nombre}
                <button
                  type="button"
                  onClick={() => alternar(c.id)}
                  aria-label={t.config.quitar(c.nombre ?? "")}
                  className="grid size-5 place-items-center rounded-full bg-white/20 text-xs leading-none hover:bg-white/35"
                >
                  ✕
                </button>
              </span>
            </li>
          ))}
        </ul>

        <form onSubmit={agregar} className="flex gap-2">
          <input
            value={propia}
            onChange={(e) => setPropia(e.target.value)}
            maxLength={MAX_NOMBRE_CATEGORIA}
            placeholder={t.config.propiaPlaceholder}
            aria-label={t.config.propiaPlaceholder}
            className="campo min-w-0 flex-1 py-2.5! text-base"
          />
          <button disabled={!propia.trim() || llenas} aria-label={t.config.agregar} className="boton-secundario shrink-0 px-4 py-2.5!">
            ＋<span className="hidden sm:inline"> {t.config.agregar}</span>
          </button>
        </form>
        {aviso && (
          <p role="status" className="animate-subir text-sm font-bold text-alto">
            {aviso}
          </p>
        )}
      </div>

      {/* Reglas de la partida */}
      <div className="space-y-5 md:border-l-2 md:border-dashed md:border-borde md:pl-8">
        <h3 className="etiqueta hidden md:block">{t.config.opciones}</h3>
        <Opciones
          titulo={t.config.rondas}
          valor={config.rondas}
          opciones={OPCIONES_RONDAS.map((r) => ({ valor: r, texto: r ? String(r) : t.config.libres }))}
          onElegir={(rondas) => cambiar({ rondas })}
        />
        <Opciones
          titulo={t.config.regla}
          valor={config.exigirTodo}
          opciones={[
            { valor: true, texto: t.config.todoLleno },
            { valor: false, texto: t.config.cuandoQuieras },
          ]}
          onElegir={(exigirTodo) => cambiar({ exigirTodo })}
        />

      {/* Letras difíciles */}
      <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-borde bg-cielo-suave/60 px-4 py-3">
        <span className="min-w-0 flex-1">
          <span className="block font-display font-semibold">{t.config.letrasDificiles}</span>
          <span className="block text-sm text-tinta-suave">{t.config.letrasDificilesTexto}</span>
        </span>
        <input
          type="checkbox"
          checked={config.letrasDificiles}
          onChange={(e) => cambiar({ letrasDificiles: e.target.checked })}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="relative h-7 w-12 shrink-0 rounded-full bg-borde-fuerte transition peer-checked:bg-acento peer-focus-visible:ring-4 peer-focus-visible:ring-cielo/50 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
        />
      </label>

      <button
        type="button"
        onClick={() => {
          onCambiar(CONFIG_BASE);
          setAviso(null);
        }}
        className="text-sm font-bold text-primario underline-offset-4 hover:underline"
      >
        ↺ {t.config.restablecer}
      </button>
      </div>
    </div>
  );
}

/** Ventana amplia con las opciones de la partida (en el celular ocupa casi toda la pantalla). */
export function VentanaPersonalizar({
  abierta,
  config,
  onCambiar,
  onCerrar,
}: {
  abierta: boolean;
  config: ConfigPartida;
  onCambiar: (c: ConfigPartida) => void;
  onCerrar: () => void;
}) {
  const { t } = useIdioma();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierta && !d.open) d.showModal();
    if (!abierta && d.open) d.close();
  }, [abierta]);

  return (
    <dialog
      ref={ref}
      onClose={onCerrar}
      onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}
      aria-labelledby="personalizar-titulo"
      className="m-auto max-h-[94dvh] w-[min(96vw,60rem)] flex-col overflow-hidden rounded-[28px] border-2 border-borde bg-white p-0 text-tinta shadow-[0_8px_0_var(--color-borde)] backdrop:bg-tinta/45 backdrop:backdrop-blur-sm open:flex open:animate-aparecer"
    >
      <header className="flex items-center gap-3 border-b-2 border-borde bg-cielo-suave px-4 py-3 sm:px-6 sm:py-4">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-2xl shadow-[0_3px_0_var(--color-borde-fuerte)]">
          ⚙️
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="personalizar-titulo" className="titulo text-xl sm:text-2xl">{t.config.personalizar}</h2>
          <p className="truncate text-sm font-semibold text-tinta-suave">
            {t.config.resumen(config.categorias.length, config.rondas)}
          </p>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          aria-label={t.comun.cerrar}
          className="grid size-10 shrink-0 place-items-center rounded-full font-black text-tinta-suave transition outline-none hover:bg-white focus-visible:ring-4 focus-visible:ring-cielo/50"
        >
          ✕
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
        <Personalizar config={config} onCambiar={onCambiar} />
      </div>

      <footer className="border-t-2 border-borde px-4 py-3 sm:flex sm:justify-end sm:px-6 sm:py-4">
        <button type="button" onClick={onCerrar} className="boton-principal w-full sm:w-auto sm:px-10">
          {t.config.listo}
        </button>
      </footer>
    </dialog>
  );
}

function Opciones<T extends string | number | boolean | null>({
  titulo,
  valor,
  opciones,
  onElegir,
}: {
  titulo: string;
  valor: T;
  opciones: { valor: T; texto: string }[];
  onElegir: (v: T) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="etiqueta mb-2">{titulo}</legend>
      <div className="flex rounded-2xl border-2 border-borde bg-cielo-suave/60 p-1">
        {opciones.map((o) => (
          <button
            key={String(o.valor)}
            type="button"
            aria-pressed={valor === o.valor}
            onClick={() => onElegir(o.valor)}
            className={`flex-1 rounded-xl px-2 py-2 text-sm font-bold whitespace-nowrap transition ${
              valor === o.valor ? "bg-white text-primario shadow-[0_2px_0_var(--color-borde-fuerte)]" : "text-tinta-suave hover:text-tinta"
            }`}
          >
            {o.texto}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
