"use client";

import { useEffect, useRef, useState } from "react";
import { colorJugador, configDe, letrasDe, MAX_CARACTERES, type CategoriaVista } from "@/lib/config";
import { useCategorias, useIdioma } from "@/lib/idioma";
import { buscarRespuesta, detalleRonda, empiezaCon, historial, type DetalleCategoria } from "@/lib/puntaje";
import type { Jugador, Partida, Respuesta, Slot } from "@/lib/tipos";
import { Avatar, Ficha } from "./Marca";
import Historial, { conmigoPrimero } from "./Historial";
import Puntos from "./Puntos";
import { TablaPuntaje } from "./Reglas";

/** Ronda en juego: una casilla por categoría y, debajo, las rondas anteriores. */
export default function Tablero({
  partida,
  respuestas,
  miSlot,
  jugadores,
  onCambio,
  onGuardar,
  onParar,
}: {
  partida: Partida;
  respuestas: Respuesta[];
  miSlot: Slot;
  jugadores: Jugador[];
  onCambio: (valores: Record<string, string>) => void;
  onGuardar: () => void;
  onParar: () => void;
}) {
  const { t } = useIdioma();
  const categorias = useCategorias(partida);
  const ids = categorias.map((c) => c.id);
  const config = configDe(partida);
  const orden = conmigoPrimero(jugadores, miSlot);
  const slots = orden.map((j) => j.slot);
  const [valores, setValores] = useState<Record<string, string>>(
    () => buscarRespuesta(respuestas, partida.ronda, miSlot)?.valores ?? {},
  );
  const [parando, setParando] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const campos = useRef<(HTMLInputElement | null)[]>([]);
  const letra = partida.letra;

  // Registra el borrador al montar (para guardarlo aunque no escriba nada).
  useEffect(() => {
    onCambio(valores);
    return () => { if (temporizador.current) clearTimeout(temporizador.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function cambiar(id: string, texto: string) {
    const nuevos = { ...valores, [id]: texto };
    setValores(nuevos);
    onCambio(nuevos);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(onGuardar, 700);
  }

  const total = categorias.length;
  const mias = ids.map((id) => empiezaCon(valores[id], letra));
  const llenas = mias.filter(Boolean).length;
  // Cómo va cada jugador (solo cuántas casillas lleva, sin mostrar sus respuestas).
  const carrera = orden.map((j) => {
    const r = j.slot === miSlot ? valores : (buscarRespuesta(respuestas, partida.ronda, j.slot)?.valores ?? {});
    const marcadas = ids.map((id) => empiezaCon(r[id], letra));
    return { ...j, marcadas, llenas: marcadas.filter(Boolean).length };
  });
  const apurado = carrera.find((c) => c.slot !== miSlot && c.llenas === total);
  const puedeParar = !config.exigirTodo || llenas === total;
  const { totales } = historial(respuestas, partida.letras, partida.ronda - 1, ids, slots);

  function parar() {
    setParando(true);
    onParar();
  }

  // Rondas anteriores, con mi total acumulado.
  const anteriores: FilaAnterior[] = [];
  for (let ronda = 1; ronda < partida.ronda; ronda++) {
    const l = partida.letras[ronda - 1] ?? null;
    const otras = slots.filter((s) => s !== miSlot).map((s) => buscarRespuesta(respuestas, ronda, s));
    const res = detalleRonda(buscarRespuesta(respuestas, ronda, miSlot), otras, l, ids);
    const previo = anteriores.at(-1)?.acumulado ?? 0;
    anteriores.push({ ronda, letra: l, detalle: res.detalle, total: res.total, acumulado: previo + res.total });
  }

  return (
    <section className="grid gap-5 lg:min-h-[calc(100dvh-8.5rem)] lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
      <div className="flex flex-col gap-5 lg:gap-6">
        {/* Marcador de la ronda */}
        <div className="tarjeta animate-subir p-4! sm:p-5!">
          <div className="flex items-center gap-4 sm:gap-6">
            <div aria-label={letra ?? ""} role="img">
              <SorteoLetra letra={letra} letras={letrasDe(config)} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="etiqueta">
                {config.rondas ? t.comun.rondaDe(partida.ronda, config.rondas) : t.comun.ronda(partida.ronda)}
              </p>
              <p className="titulo text-2xl sm:text-3xl lg:text-4xl">
                {t.tablero.todoCon} <span className="text-primario">{letra}</span>!
              </p>
              <ul className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold">
                {orden.map((j) => (
                  <li key={j.slot} className="flex items-center gap-1.5" style={{ color: colorJugador(j.slot).fondo }}>
                    <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: colorJugador(j.slot).fondo }} />
                    {j.slot === miSlot ? t.comun.tu : j.nombre} {totales[j.slot]}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 grid gap-x-6 gap-y-2 border-t-2 border-borde pt-4 sm:grid-cols-2 lg:hidden">
            {carrera.map((c) => (
              <Progreso key={c.slot} etiqueta={c.slot === miSlot ? t.comun.tu : c.nombre} valor={c.llenas} total={total} slot={c.slot} />
            ))}
          </div>

          {apurado && (
            <p className="mt-3 animate-aparecer rounded-2xl bg-acento-suave px-3 py-2 text-center text-sm font-extrabold text-acento-oscuro">
              {t.tablero.yaLleno(apurado.nombre)}
            </p>
          )}
        </div>

        {/* Casillas de la ronda actual: en escritorio llenan el alto de la pantalla */}
        <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:auto-rows-fr lg:gap-4">
          {categorias.map(({ id, nombre, icono }, i) => {
            const v = valores[id] ?? "";
            const bien = empiezaCon(v, letra);
            const mal = v.trim() !== "" && !bien;
            const ultimo = i === total - 1;
            return (
              <label
                key={id}
                style={{ animationDelay: `${0.04 * i}s` }}
                className={`grid animate-subir cursor-text ${ultimo && total % 2 ? "sm:col-span-2" : ""} grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-3xl border-2 p-3 transition lg:grid-rows-[auto_1fr] lg:gap-y-3 lg:p-5 ${
                  mal
                    ? "border-alto/60 bg-white shadow-[0_4px_0_rgb(224_80_90/0.35)]"
                    : bien
                      ? "border-acento bg-acento-suave shadow-[0_4px_0_var(--color-acento)]"
                      : "border-borde-fuerte bg-white shadow-[0_4px_0_var(--color-borde-fuerte)] focus-within:border-primario focus-within:shadow-[0_4px_0_var(--color-primario)]"
                }`}
              >
                <span
                  aria-hidden
                  className={`row-span-2 grid size-12 shrink-0 place-items-center rounded-2xl text-2xl lg:row-span-1 lg:size-14 lg:text-3xl ${bien ? "bg-white" : "bg-cielo-suave"}`}
                >
                  {icono}
                </span>
                <span className={`col-start-2 row-start-1 block truncate etiqueta lg:text-sm ${mal ? "text-alto!" : bien ? "text-acento-oscuro!" : ""}`}>
                  {mal ? t.tablero.noEmpieza(letra ?? "") : nombre}
                </span>
                <span className="col-start-3 row-span-2 row-start-1 lg:row-span-1">
                  {bien ? (
                    <span aria-hidden className="grid size-8 animate-aparecer place-items-center rounded-full bg-acento text-sm font-black text-white">✓</span>
                  ) : mal ? (
                    <span aria-hidden className="grid size-8 animate-aparecer place-items-center rounded-full bg-alto text-sm font-black text-white">!</span>
                  ) : (
                    <span aria-hidden className="hidden font-display text-sm font-semibold text-tinta-suave/40 lg:inline">{i + 1}/{total}</span>
                  )}
                </span>
                <input
                  ref={(el) => { campos.current[i] = el; }}
                  autoFocus={i === 0}
                  value={v}
                  maxLength={MAX_CARACTERES}
                  onChange={(e) => cambiar(id, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (ultimo) e.currentTarget.blur();
                      else campos.current[i + 1]?.focus();
                    }
                  }}
                  aria-label={nombre}
                  enterKeyHint={ultimo ? "done" : "next"}
                  placeholder={`${letra}…`}
                  autoCapitalize="words"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={mal}
                  className={`col-start-2 row-start-2 w-full min-w-0 bg-transparent font-display text-xl font-medium outline-none placeholder:text-tinta-suave/30 lg:col-span-3 lg:col-start-1 lg:self-end lg:border-b-2 lg:border-dashed lg:pb-1 lg:text-3xl ${
                    mal ? "text-alto lg:border-alto/30" : bien ? "text-tinta lg:border-transparent" : "text-tinta lg:border-borde-fuerte"
                  }`}
                />
              </label>
            );
          })}

        </div>

        {/* ¡Basta!: debajo de las casillas, en todas las pantallas (sin anclar). */}
        <div
          className={`tarjeta flex animate-subir flex-col items-stretch gap-4 p-4! [animation-delay:.2s] sm:flex-row sm:items-center sm:p-5! ${
            puedeParar ? "border-acento! bg-acento-suave/40!" : ""
          }`}
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Anillo valor={llenas} total={total} etiqueta={t.tablero.listas(llenas, total)} />
            <p className="text-sm font-semibold text-tinta-suave sm:text-base">
              {puedeParar ? (
                <>
                  <b className="font-extrabold text-acento-oscuro">🎉 {t.tablero.listo}</b> {t.tablero.gritaAntes}
                </>
              ) : (
                <>
                  💡 {t.tablero.llenaPara(total)} <b className="font-extrabold text-primario">{letra}</b> {t.tablero.paraGritar}
                </>
              )}
            </p>
          </div>
          <button
            disabled={!puedeParar || parando}
            onClick={parar}
            className={`boton-alto w-full shrink-0 sm:w-auto sm:px-12 ${puedeParar && !parando ? "animate-latir" : ""}`}
            title={puedeParar ? "" : t.tablero.llenaTitle(total, letra ?? "")}
          >
            {t.comun.botonBasta}
          </button>
        </div>
      </div>

      {/* Columna lateral: duelo en vivo, marcador y rondas anteriores (o consejos en la primera ronda) */}
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <DueloEnVivo letra={letra} miSlot={miSlot} categorias={categorias} carrera={carrera} />
        {anteriores.length > 0 ? (
          <>
            <div className="space-y-3">
              <h2 className="etiqueta px-1">{t.tablero.marcador}</h2>
              <Historial
                respuestas={respuestas}
                letras={partida.letras}
                hastaRonda={partida.ronda - 1}
                jugadores={jugadores}
                miSlot={miSlot}
                ids={ids}
              />
            </div>
            <RondasAnteriores filas={anteriores} categorias={categorias} />
          </>
        ) : (
          <Consejos />
        )}
      </aside>

    </section>
  );
}

/** Qué categorías lleva cada jugador (sin revelar sus respuestas). Solo en escritorio. */
function DueloEnVivo({
  letra,
  miSlot,
  categorias,
  carrera,
}: {
  letra: string | null;
  miSlot: Slot;
  categorias: CategoriaVista[];
  carrera: (Jugador & { marcadas: boolean[]; llenas: number })[];
}) {
  const { t } = useIdioma();
  const muchos = carrera.length > 3;

  return (
    <div className="tarjeta hidden animate-subir space-y-4 p-5! [animation-delay:.1s] lg:block">
      <div className="flex items-center justify-between">
        <div>
          <p className="etiqueta">{t.tablero.conLa(letra ?? "")}</p>
          <h2 className="titulo text-xl">{t.tablero.duelo}</h2>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-acento-suave px-2.5 py-1 text-xs font-extrabold text-acento-oscuro">
          <span className="size-2 animate-pulse rounded-full bg-acento" /> {t.tablero.enVivo}
        </span>
      </div>
      <ul className={muchos ? "space-y-3" : "divide-y-2 divide-borde [&>li]:py-3 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0"}>
        {carrera.map((c) => {
          const { fondo, canto } = colorJugador(c.slot);
          return (
            <li key={c.slot} className="space-y-2">
              <div className="flex items-center gap-2.5">
                <Avatar nombre={c.nombre} slot={c.slot} tamano={muchos ? "sm" : "md"} />
                <span className="min-w-0 flex-1 truncate font-display text-lg font-semibold">
                  {c.slot === miSlot ? t.comun.tu : c.nombre}
                </span>
                <span className="font-display text-xl font-bold tabular-nums" style={{ color: fondo }}>
                  {c.llenas}/{c.marcadas.length}
                </span>
              </div>
              {muchos ? (
                // Con muchos jugadores: barra segmentada, más compacta.
                <div className="flex gap-1">
                  {c.marcadas.map((m, i) => (
                    <span
                      key={i}
                      title={`${categorias[i]?.nombre}: ${m ? t.tablero.lista : t.tablero.pendiente}`}
                      className="h-2.5 flex-1 rounded-full bg-cielo-suave transition-colors duration-300"
                      style={m ? { backgroundColor: fondo } : undefined}
                    />
                  ))}
                </div>
              ) : (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(2.6rem,1fr))] gap-1.5">
                  {categorias.map((cat, i) => (
                    <li
                      key={cat.id}
                      title={`${cat.nombre}: ${c.marcadas[i] ? t.tablero.lista : t.tablero.pendiente}`}
                      style={c.marcadas[i] ? { backgroundColor: fondo, boxShadow: `0 3px 0 ${canto}` } : undefined}
                      className={`grid aspect-square place-items-center rounded-xl text-lg transition duration-300 ${
                        c.marcadas[i] ? "scale-100" : "scale-90 bg-cielo-suave opacity-60 grayscale"
                      }`}
                    >
                      <span aria-hidden>{cat.icono}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** La letra "gira" como una ruleta antes de quedarse fija. */
function SorteoLetra({ letra, letras }: { letra: string | null; letras: string[] }) {
  const sinMovimiento = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [mostrada, setMostrada] = useState<string | null>(sinMovimiento ? letra : letras[0]);
  const [listo, setListo] = useState(sinMovimiento);

  useEffect(() => {
    if (listo) return;
    let n = 0;
    const id = setInterval(() => {
      n++;
      if (n >= 14) {
        clearInterval(id);
        setMostrada(letra);
        setListo(true);
      } else {
        setMostrada(letras[(n * 7) % letras.length]);
      }
    }, 60);
    return () => clearInterval(id);
    // Solo al montar: cada ronda vuelve a montar el tablero.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Ficha
      letra={mostrada}
      tamano="md"
      tono={listo ? "primario" : "cielo"}
      className={listo ? "animate-aparecer" : "rotate-6"}
      style={{ "--giro": "-4deg" } as React.CSSProperties}
    />
  );
}

function Progreso({
  etiqueta,
  valor,
  total,
  slot,
}: {
  etiqueta: string;
  valor: number;
  total: number;
  slot: Slot;
}) {
  return (
    <div className="flex items-center gap-3 text-sm font-bold">
      <span className="w-20 truncate text-tinta-suave">{etiqueta}</span>
      <span className="h-3.5 flex-1 overflow-hidden rounded-full bg-cielo-suave ring-2 ring-borde">
        <span
          className="block h-full rounded-full transition-[width] duration-500 ease-out"
          style={{ width: `${(valor / total) * 100}%`, backgroundColor: colorJugador(slot).fondo }}
        />
      </span>
      <span className="w-9 text-right font-display text-base tabular-nums">{valor}/{total}</span>
    </div>
  );
}

/** Progreso circular junto al botón ¡Basta! */
function Anillo({ valor, total, etiqueta }: { valor: number; total: number; etiqueta: string }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-14 shrink-0 place-items-center" aria-label={etiqueta} role="img">
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" strokeWidth="6" className="stroke-cielo-suave" />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - valor / total)}
          className={`transition-[stroke-dashoffset] duration-500 ${valor === total ? "stroke-acento" : "stroke-primario"}`}
        />
      </svg>
      <span className="font-display text-base font-semibold tabular-nums">{valor}/{total}</span>
    </div>
  );
}

type FilaAnterior = {
  ronda: number;
  letra: string | null;
  detalle: DetalleCategoria[];
  total: number;
  acumulado: number;
};

function RondasAnteriores({ filas, categorias }: { filas: FilaAnterior[]; categorias: CategoriaVista[] }) {
  const { t } = useIdioma();
  const porId = Object.fromEntries(categorias.map((c) => [c.id, c]));
  return (
    <div className="space-y-3">
      <h2 className="etiqueta px-1">{t.tablero.tusRespuestas}</h2>
      <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {filas.map((f) => (
          <details key={f.ronda} className="group rounded-3xl border-2 border-borde bg-white shadow-[0_4px_0_var(--color-borde)]">
            <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-3 [&::-webkit-details-marker]:hidden">
              <Ficha letra={f.letra} tamano="sm" tono="cielo" />
              <span className="flex-1">
                <span className="block font-display text-lg font-semibold">{t.comun.ronda(f.ronda)}</span>
                <span className="block text-xs font-bold text-tinta-suave">{t.tablero.acumulado(f.acumulado)}</span>
              </span>
              <Puntos valor={f.total} grande />
              <span aria-hidden className="text-tinta-suave transition group-open:rotate-180">▾</span>
            </summary>
            <dl className="grid gap-2 border-t-2 border-borde px-3 py-3 text-sm">
              {f.detalle.map((d) => (
                <div key={d.categoria} className="flex min-w-0 items-center gap-2">
                  <span aria-hidden className="text-base">{porId[d.categoria]?.icono}</span>
                  <div className="min-w-0 flex-1">
                    <dt className="sr-only">{porId[d.categoria]?.nombre}</dt>
                    <dd className={`truncate ${d.valor ? "font-bold" : "text-tinta-suave"}`}>{d.valor || "—"}</dd>
                  </div>
                  <Puntos valor={d.puntos} />
                </div>
              ))}
            </dl>
          </details>
        ))}
      </div>
    </div>
  );
}

function Consejos() {
  const { t } = useIdioma();
  return (
    <div className="tarjeta animate-subir space-y-5 [animation-delay:.15s]">
      <div>
        <p className="etiqueta">{t.tablero.primeraRonda}</p>
        <h2 className="titulo text-xl">{t.tablero.consejos}</h2>
      </div>
      <ul className="space-y-3">
        {t.tablero.listaConsejos.map((c, i) => (
          <li key={i} className="flex items-start gap-3 text-sm font-semibold text-tinta-suave">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-cielo-suave text-lg">{c.icono}</span>
            <span className="pt-1">{c.texto}</span>
          </li>
        ))}
      </ul>
      <div className="space-y-2">
        <p className="etiqueta">{t.reglas.puntaje}</p>
        <TablaPuntaje />
      </div>
    </div>
  );
}
