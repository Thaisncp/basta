"use client";

import { useEffect, useRef, useState } from "react";
import { configDe, letrasDe, MAX_CARACTERES, type CategoriaVista } from "@/lib/config";
import { useCategorias, useIdioma } from "@/lib/idioma";
import { buscarRespuesta, detalleRonda, empiezaCon, historial, type DetalleCategoria } from "@/lib/puntaje";
import type { Partida, Respuesta, Slot } from "@/lib/tipos";
import { Avatar, Ficha } from "./Marca";
import Historial from "./Historial";
import Puntos from "./Puntos";
import { TablaPuntaje } from "./Reglas";

/** Ronda en juego: una casilla por categoría y, debajo, las rondas anteriores. */
export default function Tablero({
  partida,
  respuestas,
  miSlot,
  miNombre,
  nombreRival,
  onCambio,
  onGuardar,
  onParar,
}: {
  partida: Partida;
  respuestas: Respuesta[];
  miSlot: Slot;
  miNombre: string;
  nombreRival: string;
  onCambio: (valores: Record<string, string>) => void;
  onGuardar: () => void;
  onParar: () => void;
}) {
  const { t } = useIdioma();
  const categorias = useCategorias(partida);
  const ids = categorias.map((c) => c.id);
  const config = configDe(partida);
  const rivalSlot: Slot = miSlot === 1 ? 2 : 1;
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
  const rival = buscarRespuesta(respuestas, partida.ronda, rivalSlot);
  const delRival = ids.map((id) => Boolean((rival?.valores?.[id] ?? "").trim()));
  const llenasRival = delRival.filter(Boolean).length;
  const puedeParar = !config.exigirTodo || llenas === total;
  const { totales } = historial(respuestas, partida.letras, partida.ronda - 1, ids);

  function parar() {
    setParando(true);
    onParar();
  }

  // Rondas anteriores, con mi total acumulado.
  const anteriores: FilaAnterior[] = [];
  for (let ronda = 1; ronda < partida.ronda; ronda++) {
    const l = partida.letras[ronda - 1] ?? null;
    const res = detalleRonda(buscarRespuesta(respuestas, ronda, miSlot), buscarRespuesta(respuestas, ronda, rivalSlot), l, ids);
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
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold">
                <span className="text-primario">{t.comun.tu} {totales[miSlot]}</span>
                <span className="text-tinta-suave/50">•</span>
                <span className="text-acento-oscuro">{nombreRival} {totales[rivalSlot]}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-2 border-t-2 border-borde pt-4 sm:grid-cols-2 sm:gap-6 lg:hidden">
            <Progreso etiqueta={t.comun.tu} valor={llenas} total={total} tono="primario" />
            <Progreso etiqueta={nombreRival} valor={llenasRival} total={total} tono="acento" />
          </div>

          {llenasRival === total && (
            <p className="mt-3 animate-aparecer rounded-2xl bg-acento-suave px-3 py-2 text-center text-sm font-extrabold text-acento-oscuro">
              {t.tablero.yaLleno(nombreRival)}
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
                  <b className="font-extrabold text-acento-oscuro">🎉 {t.tablero.listo}</b> {t.tablero.gritaAntes(nombreRival)}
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
        <DueloEnVivo
          letra={letra}
          miNombre={miNombre}
          nombreRival={nombreRival}
          categorias={categorias}
          mias={mias}
          delRival={delRival}
        />
        {anteriores.length > 0 ? (
          <>
            <div className="space-y-3">
              <h2 className="etiqueta px-1">{t.tablero.marcador}</h2>
              <Historial
                respuestas={respuestas}
                letras={partida.letras}
                hastaRonda={partida.ronda - 1}
                nombres={{ [miSlot]: miNombre, [rivalSlot]: nombreRival } as Record<Slot, string>}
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

/** Qué categorías lleva cada jugador (sin revelar las respuestas del rival). Solo en escritorio. */
function DueloEnVivo({
  letra,
  miNombre,
  nombreRival,
  categorias,
  mias,
  delRival,
}: {
  letra: string | null;
  miNombre: string;
  nombreRival: string;
  categorias: CategoriaVista[];
  mias: boolean[];
  delRival: boolean[];
}) {
  const { t } = useIdioma();
  const fila = (nombre: string, etiqueta: string, marcadas: boolean[], tono: "primario" | "acento") => {
    const n = marcadas.filter(Boolean).length;
    return (
      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5">
          <Avatar nombre={nombre} tono={tono} />
          <span className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{etiqueta}</span>
          <span className={`font-display text-xl font-bold tabular-nums ${tono === "primario" ? "text-primario" : "text-acento-oscuro"}`}>
            {n}/{marcadas.length}
          </span>
        </div>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(2.6rem,1fr))] gap-1.5">
          {categorias.map((c, i) => (
            <li
              key={c.id}
              title={`${c.nombre}: ${marcadas[i] ? t.tablero.lista : t.tablero.pendiente}`}
              className={`grid aspect-square place-items-center rounded-xl text-lg transition duration-300 ${
                marcadas[i]
                  ? tono === "primario"
                    ? "scale-100 bg-primario shadow-[0_3px_0_var(--color-primario-oscuro)]"
                    : "scale-100 bg-acento shadow-[0_3px_0_var(--color-acento-borde)]"
                  : "scale-90 bg-cielo-suave opacity-60 grayscale"
              }`}
            >
              <span aria-hidden>{c.icono}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="tarjeta hidden animate-subir space-y-5 p-5! [animation-delay:.1s] lg:block">
      <div className="flex items-center justify-between">
        <div>
          <p className="etiqueta">{t.tablero.conLa(letra ?? "")}</p>
          <h2 className="titulo text-xl">{t.tablero.duelo}</h2>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-acento-suave px-2.5 py-1 text-xs font-extrabold text-acento-oscuro">
          <span className="size-2 animate-pulse rounded-full bg-acento" /> {t.tablero.enVivo}
        </span>
      </div>
      {fila(miNombre, t.comun.tu, mias, "primario")}
      <div className="h-0.5 rounded bg-borde" />
      {fila(nombreRival, nombreRival, delRival, "acento")}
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
  tono,
}: {
  etiqueta: string;
  valor: number;
  total: number;
  tono: "primario" | "acento";
}) {
  return (
    <div className="flex items-center gap-3 text-sm font-bold">
      <span className="w-20 truncate text-tinta-suave">{etiqueta}</span>
      <span className="h-3.5 flex-1 overflow-hidden rounded-full bg-cielo-suave ring-2 ring-borde">
        <span
          className={`block h-full rounded-full transition-[width] duration-500 ease-out ${tono === "primario" ? "bg-primario" : "bg-acento"}`}
          style={{ width: `${(valor / total) * 100}%` }}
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
