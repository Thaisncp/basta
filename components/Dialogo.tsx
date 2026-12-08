"use client";

import { useEffect, useRef } from "react";
import { Ficha } from "./Marca";

/** Ventana de confirmación con el estilo del juego (reemplaza a `confirm()`). */
export default function Dialogo({
  abierto,
  icono,
  titulo,
  children,
  confirmar,
  cancelar = "Cancelar",
  onConfirmar,
  onCerrar,
}: {
  abierto: boolean;
  icono: string;
  titulo: string;
  children: React.ReactNode;
  confirmar: string;
  cancelar?: string;
  onConfirmar: () => void;
  onCerrar: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      onClose={onCerrar}
      onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}
      aria-labelledby="dialogo-titulo"
      className="m-auto w-[min(92vw,28rem)] overflow-visible rounded-[28px] border-2 border-borde bg-white p-0 text-tinta shadow-[0_8px_0_var(--color-borde)] backdrop:bg-tinta/45 backdrop:backdrop-blur-sm open:animate-aparecer"
    >
      <div className="px-6 pt-12 pb-6 text-center sm:px-8 sm:pb-8">
        <Ficha letra={icono} tamano="md" tono="blanco" className="absolute -top-9 left-1/2 -translate-x-1/2 -rotate-6 text-3xl! sm:text-4xl!" />
        <h2 id="dialogo-titulo" className="titulo text-2xl sm:text-3xl">{titulo}</h2>
        <div className="mt-2 font-semibold text-tinta-suave">{children}</div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <button type="button" autoFocus onClick={onCerrar} className="boton-secundario">{cancelar}</button>
          <button type="button" onClick={onConfirmar} className="boton-principal">{confirmar}</button>
        </div>
      </div>
    </dialog>
  );
}
