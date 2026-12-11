"use client";

import { useIdioma } from "@/lib/idioma";
import type { Idioma } from "@/lib/config";

const IDIOMAS: { id: Idioma; nombre: string }[] = [
  { id: "es", nombre: "Español" },
  { id: "en", nombre: "English" },
];

/** Interruptor ES / EN, bien visible: borde azul, globo y el idioma activo relleno. */
export default function SelectorIdioma({ className = "" }: { className?: string }) {
  const { idioma, t, cambiarIdioma } = useIdioma();
  return (
    <div
      role="group"
      aria-label={t.comun.idioma}
      title={t.comun.idioma}
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-primario bg-white p-1 shadow-[0_4px_0_var(--color-primario-oscuro)] ${className}`}
    >
      <span aria-hidden className="hidden pr-0.5 pl-1.5 text-xl leading-none sm:inline">
        🌐
      </span>
      {IDIOMAS.map((i) => (
        <button
          key={i.id}
          type="button"
          lang={i.id}
          title={i.nombre}
          aria-pressed={idioma === i.id}
          onClick={() => cambiarIdioma(i.id)}
          className={`rounded-full px-3 py-1.5 font-display text-sm leading-none font-bold transition outline-none focus-visible:ring-4 focus-visible:ring-cielo/60 sm:px-4 sm:py-2 sm:text-base ${
            idioma === i.id
              ? "bg-primario text-white shadow-[inset_0_-3px_0_var(--color-primario-oscuro)]"
              : "text-primario hover:bg-primario-suave"
          }`}
        >
          {i.id.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
