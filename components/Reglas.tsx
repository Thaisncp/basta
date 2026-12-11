"use client";

import { PUNTOS, verCategoria, type ConfigPartida } from "@/lib/config";
import { useIdioma } from "@/lib/idioma";

/** Panel con las reglas del juego y las opciones de esta sala, para acompañar la sala de espera. */
export default function Reglas({ config }: { config: ConfigPartida }) {
  const { idioma, t } = useIdioma();
  const categorias = config.categorias.map((c) => verCategoria(c, idioma));

  return (
    <aside className="tarjeta animate-subir space-y-6 bg-white/85 backdrop-blur [animation-delay:.15s] sm:p-8!">
      <div>
        <p className="etiqueta">{t.reglas.mientras}</p>
        <h2 className="titulo text-2xl">{t.reglas.titulo}</h2>
      </div>

      <ol className="space-y-3">
        {t.reglas.pasos.map((p, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-cielo-suave text-2xl">{p.icono}</span>
            <span>
              <span className="block font-display text-lg leading-tight font-semibold">
                <span className="text-primario">{i + 1}.</span> {p.titulo}
              </span>
              <span className="block text-sm font-semibold text-tinta-suave">{p.texto}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="space-y-2">
        <p className="etiqueta">{t.reglas.categoriasSala}</p>
        <ul className="flex flex-wrap gap-2">
          {categorias.map((c) => (
            <li key={c.id} className="rounded-full bg-acento-suave px-3 py-1 text-sm font-bold text-acento-oscuro">
              {c.icono} {c.nombre}
            </li>
          ))}
        </ul>
        <ul className="space-y-1 pt-1 text-sm font-semibold text-tinta-suave">
          <li>🏁 {t.reglas.rondasSala(config.rondas)}</li>
          <li>✋ {config.exigirTodo ? t.reglas.reglaTodo : t.reglas.reglaLibre}</li>
          {config.letrasDificiles && <li>🔥 {t.reglas.conDificiles}</li>}
        </ul>
      </div>

      <div className="space-y-2">
        <p className="etiqueta">{t.reglas.puntaje}</p>
        <TablaPuntaje />
      </div>
    </aside>
  );
}

/** Qué vale cada respuesta. */
export function TablaPuntaje() {
  const { t } = useIdioma();
  return (
    <ul className="grid grid-cols-3 gap-2 text-center">
      <li className="rounded-2xl bg-acento-oscuro px-2 py-3 text-white shadow-[0_4px_0_var(--color-acento-borde)]">
        <span className="block font-display text-2xl font-bold">{PUNTOS.unica}</span>
        <span className="block text-xs leading-tight font-bold text-white/85">{t.reglas.unica}</span>
      </li>
      <li className="rounded-2xl bg-cielo px-2 py-3 text-tinta shadow-[0_4px_0_var(--color-cielo-oscuro)]">
        <span className="block font-display text-2xl font-bold">{PUNTOS.repetida}</span>
        <span className="block text-xs leading-tight font-bold text-tinta/70">{t.reglas.igual}</span>
      </li>
      <li className="rounded-2xl bg-borde px-2 py-3 text-tinta-suave shadow-[0_4px_0_var(--color-borde-fuerte)]">
        <span className="block font-display text-2xl font-bold">{PUNTOS.invalida}</span>
        <span className="block text-xs leading-tight font-bold">{t.reglas.invalida}</span>
      </li>
    </ul>
  );
}
