"use client";

import { useEffect } from "react";
import { Ficha } from "./Marca";
import { useIdioma } from "@/lib/idioma";

/** Notificación flotante del juego (errores de conexión, etc.). Se cierra sola. */
export function Aviso({ mensaje, onCerrar }: { mensaje: string; onCerrar: () => void }) {
  const { t } = useIdioma();
  useEffect(() => {
    const id = setTimeout(onCerrar, 6000);
    return () => clearTimeout(id);
  }, [mensaje, onCerrar]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4">
      <div
        role="alert"
        className="pointer-events-auto flex w-full max-w-md animate-aparecer items-center gap-3 rounded-3xl border-2 border-alto/40 bg-white p-3 pr-4 shadow-[0_6px_0_rgb(224_80_90/0.3)]"
      >
        <Ficha letra="!" tamano="sm" className="rotate-[-8deg] bg-alto! shadow-[0_3px_0_var(--color-alto-oscuro)]!" />
        <p className="flex-1 text-sm font-bold text-tinta">{mensaje}</p>
        <button
          onClick={onCerrar}
          aria-label={t.comun.cerrar}
          className="grid size-8 shrink-0 place-items-center rounded-full font-black text-tinta-suave transition hover:bg-cielo-suave"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

/** Anuncio a pantalla completa cuando alguien grita ¡Basta! Se cierra solo o al tocarlo. */
export function AnuncioBasta({ quien, onCerrar }: { quien: string; onCerrar: () => void }) {
  const { t } = useIdioma();
  useEffect(() => {
    const id = setTimeout(onCerrar, 2200);
    return () => clearTimeout(id);
  }, [onCerrar]);

  return (
    <div
      role="status"
      onClick={onCerrar}
      className="fixed inset-0 z-50 grid cursor-pointer animate-subir place-items-center bg-primario/92 px-4 backdrop-blur-sm [animation-duration:.25s]"
    >
      <div className="text-center">
        <div className="flex justify-center gap-1.5 sm:gap-3" aria-hidden>
          {"BASTA".split("").map((l, i) => (
            <Ficha
              key={i}
              letra={l}
              tamano="titulo"
              tono={i % 2 ? "acento" : "blanco"}
              className="animate-aparecer"
              style={{ "--giro": `${i % 2 ? 5 : -5}deg`, animationDelay: `${0.06 * i}s` } as React.CSSProperties}
            />
          ))}
        </div>
        <p className="titulo mt-8 animate-subir text-3xl text-white [animation-delay:.35s] sm:text-5xl">✋ {quien}</p>
        <p className="mt-2 animate-subir font-bold text-white/75 [animation-delay:.45s]">{t.sala.anuncioSub}</p>
      </div>
    </div>
  );
}
