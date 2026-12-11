import type { CSSProperties } from "react";
import { colorJugador } from "@/lib/config";

type Tono = "primario" | "acento" | "cielo" | "blanco";

const TONOS: Record<Tono, string> = {
  primario: "bg-primario text-white shadow-[0_var(--canto)_0_var(--color-primario-oscuro)]",
  acento: "bg-acento text-white shadow-[0_var(--canto)_0_var(--color-acento-borde)]",
  cielo: "bg-cielo text-tinta shadow-[0_var(--canto)_0_var(--color-cielo-oscuro)]",
  blanco: "border-2 border-borde-fuerte bg-white text-primario shadow-[0_var(--canto)_0_var(--color-borde-fuerte)]",
};

const TAMANOS = {
  xs: "size-8 rounded-lg text-base [--canto:3px]",
  sm: "size-10 rounded-xl text-xl [--canto:3px]",
  md: "size-16 rounded-2xl text-4xl [--canto:5px] sm:size-20 sm:text-5xl",
  lg: "size-24 rounded-3xl text-6xl [--canto:7px] sm:size-28 sm:text-7xl",
  titulo: "size-12 rounded-2xl text-3xl min-[360px]:size-14 min-[360px]:text-4xl [--canto:5px] sm:size-20 sm:rounded-3xl sm:text-6xl sm:[--canto:7px] 2xl:size-24 2xl:text-7xl",
};

/** Ficha de letra con canto 3D, como las de un juego de mesa. */
export function Ficha({
  letra,
  tamano = "md",
  tono = "primario",
  className = "",
  style,
}: {
  letra: string | null;
  tamano?: keyof typeof TAMANOS;
  tono?: Tono;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      aria-hidden
      style={style}
      className={`grid shrink-0 place-items-center font-display leading-none font-bold select-none ${TAMANOS[tamano]} ${TONOS[tono]} ${className}`}
    >
      {letra ?? "?"}
    </span>
  );
}

/** Logotipo: ficha "B" + nombre. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Ficha letra="B" tamano="sm" className="-rotate-6" />
      <span className="font-display text-2xl font-bold tracking-tight text-primario max-[400px]:hidden">¡Basta!</span>
    </span>
  );
}

/** Inicial del nombre en un círculo, con el color del jugador (según su puesto en la sala). */
export function Avatar({
  nombre,
  slot = 1,
  tamano = "md",
}: {
  nombre: string;
  slot?: number;
  tamano?: "sm" | "md" | "lg";
}) {
  const { fondo, canto } = colorJugador(slot);
  return (
    <span
      aria-hidden
      style={{ backgroundColor: fondo, boxShadow: `0 3px 0 ${canto}` }}
      className={`grid shrink-0 place-items-center rounded-full font-display font-bold text-white ${
        tamano === "lg" ? "size-16 text-3xl sm:size-20 sm:text-4xl" : tamano === "sm" ? "size-8 text-base" : "size-10 text-lg"
      }`}
    >
      {nombre.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

/** "B A S T A" saltando: indicador de carga. */
export function Cargando({ texto }: { texto: string }) {
  return (
    <div className="flex flex-col items-center gap-5" role="status">
      <div className="flex gap-1.5">
        {"BASTA".split("").map((l, i) => (
          <Ficha
            key={i}
            letra={l}
            tamano="sm"
            tono={i % 2 ? "acento" : "primario"}
            className="animate-rebotar"
            style={{ animationDelay: `${i * 0.12}s` }}
          />
        ))}
      </div>
      <p className="font-display text-lg text-tinta-suave">{texto}</p>
    </div>
  );
}

const COLORES_CONFETI = ["#2973b2", "#48a6a7", "#9acbd0", "#1d5689", "#ffffff"];

/** Lluvia de confeti decorativa (determinista para que no cambie entre renders). */
export function Confeti({ piezas = 36 }: { piezas?: number }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden">
      {Array.from({ length: piezas }, (_, i) => {
        const azar = (n: number) => {
          const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
          return Math.round((x - Math.floor(x)) * 1000) / 1000;
        };
        return (
          <span
            key={i}
            className="absolute -top-6 block animate-confeti rounded-sm"
            style={{
              left: `${(azar(1) * 100).toFixed(1)}%`,
              width: `${Math.round(6 + azar(2) * 8)}px`,
              height: `${Math.round(10 + azar(3) * 10)}px`,
              backgroundColor: COLORES_CONFETI[i % COLORES_CONFETI.length],
              animationDelay: `${(azar(4) * 3).toFixed(2)}s`,
              animationDuration: `${(2.6 + azar(5) * 2).toFixed(2)}s`,
              outline: "1px solid rgb(16 42 67 / 0.08)",
            }}
          />
        );
      })}
    </div>
  );
}
