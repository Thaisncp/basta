"use client";

import { useState } from "react";
import { Ficha } from "./Marca";

type Tono = "primario" | "acento" | "cielo" | "blanco";

/** "BASTA" en fichas que se mecen en ola; al tocar una, da una voltereta. */
export default function TituloBasta({
  tonos,
  className = "",
}: {
  tonos: [Tono, Tono, Tono, Tono, Tono];
  className?: string;
}) {
  const [saltando, setSaltando] = useState<number[]>([]);
  const giros = ["-6deg", "4deg", "-3deg", "5deg", "-4deg"];

  return (
    <div className={`flex gap-2 sm:gap-3 ${className}`} aria-hidden>
      {"BASTA".split("").map((letra, i) => (
        <span
          key={i}
          className="animate-ola transition-[scale] duration-200 hover:scale-110"
          style={{ animationDelay: `${0.6 + i * 0.14}s` }}
        >
          <span
            onClick={() => setSaltando((s) => (s.includes(i) ? s : [...s, i]))}
            onAnimationEnd={(e) => {
              if (e.animationName === "voltereta") setSaltando((s) => s.filter((x) => x !== i));
            }}
            className={`block cursor-pointer ${saltando.includes(i) ? "animate-voltereta" : ""}`}
          >
            <Ficha
              letra={letra}
              tamano="titulo"
              tono={tonos[i]}
              className="animate-aparecer"
              style={{ "--giro": giros[i], animationDelay: `${0.08 * i}s` } as React.CSSProperties}
            />
          </span>
        </span>
      ))}
    </div>
  );
}
