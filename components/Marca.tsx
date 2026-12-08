import type { CSSProperties } from "react";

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
  titulo: "size-14 rounded-2xl text-4xl [--canto:5px] sm:size-20 sm:rounded-3xl sm:text-6xl sm:[--canto:7px]",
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
      <span className="font-display text-2xl font-bold tracking-tight text-primario">¡Basta!</span>
    </span>
  );
}

/** Inicial del nombre en un círculo, para identificar a cada jugador. */
export function Avatar({
  nombre,
  tono = "primario",
  grande = false,
}: {
  nombre: string;
  tono?: "primario" | "acento";
  grande?: boolean;
}) {
  const color =
    tono === "primario"
      ? "bg-primario text-white shadow-[0_3px_0_var(--color-primario-oscuro)]"
      : "bg-acento text-white shadow-[0_3px_0_var(--color-acento-borde)]";
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full font-display font-bold ${color} ${
        grande ? "size-16 text-3xl sm:size-20 sm:text-4xl" : "size-10 text-lg"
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

// Letras que flotan de fondo (solo decoración).
const FONDO = [
  { letra: "P", tono: "cielo", clase: "top-[6%] left-[2%] hidden md:grid", giro: "-12deg", retraso: "0s" },
  { letra: "B", tono: "blanco", clase: "top-[8%] right-[6%] hidden md:grid", giro: "14deg", retraso: "0.6s" },
  { letra: "L", tono: "blanco", clase: "top-[58%] left-[2%] hidden md:grid", giro: "10deg", retraso: "1.2s" },
  { letra: "A", tono: "cielo", clase: "bottom-[10%] right-[4%] hidden md:grid", giro: "-8deg", retraso: "1.8s" },
  { letra: "H", tono: "cielo", clase: "top-[36%] right-[2%] hidden lg:grid", giro: "8deg", retraso: "0.9s" },
  { letra: "M", tono: "blanco", clase: "bottom-[2%] left-[44%] hidden lg:grid", giro: "6deg", retraso: "2.4s" },
  { letra: "C", tono: "blanco", clase: "bottom-[3%] left-[5%] hidden lg:grid", giro: "-6deg", retraso: "1.5s" },
] as const;

/** Fichas decorativas flotando. El contenedor padre debe ser `relative isolate overflow-hidden`. */
export function FichasFondo() {
  return (
    <>
      {FONDO.map((f, i) => (
        <Ficha
          key={i}
          letra={f.letra}
          tamano="md"
          tono={f.tono}
          className={`pointer-events-none absolute -z-10 animate-flotar opacity-60 ${f.clase}`}
          style={{ "--giro": f.giro, animationDelay: f.retraso } as CSSProperties}
        />
      ))}
    </>
  );
}
