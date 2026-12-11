"use client";

import { useEffect, useRef } from "react";
import { Ficha } from "./Marca";
import { useIdioma } from "@/lib/idioma";

// Letras que flotan de fondo. Se pueden arrastrar y lanzar (una distracción mientras esperas).
const FONDO = [
  { letra: "P", tono: "cielo", clase: "top-[6%] left-[2%] hidden md:block", giro: "-12deg", retraso: "0s" },
  { letra: "B", tono: "blanco", clase: "top-[4%] left-[47%] hidden md:block", giro: "14deg", retraso: "0.6s" },
  { letra: "L", tono: "blanco", clase: "top-[58%] left-[2%] hidden md:block", giro: "10deg", retraso: "1.2s" },
  { letra: "A", tono: "cielo", clase: "bottom-[10%] right-[4%] hidden md:block", giro: "-8deg", retraso: "1.8s" },
  { letra: "H", tono: "cielo", clase: "top-[36%] right-[2%] hidden lg:block", giro: "8deg", retraso: "0.9s" },
  { letra: "M", tono: "blanco", clase: "bottom-[2%] left-[44%] hidden lg:block", giro: "6deg", retraso: "2.4s" },
  { letra: "C", tono: "blanco", clase: "bottom-[3%] left-[5%] hidden lg:block", giro: "-6deg", retraso: "1.5s" },
] as const;

/**
 * Fichas decorativas flotando, que se pueden agarrar y lanzar.
 * El contenedor padre debe ser `relative isolate overflow-hidden`, y el contenido encima
 * debe dejar pasar el puntero en las zonas vacías (`pointer-events-none`) para poder atraparlas.
 */
export function FichasFondo() {
  return (
    <>
      {FONDO.map((f, i) => (
        <FichaArrastrable key={i} {...f} />
      ))}
    </>
  );
}

const FRICCION = 0.94; // por cada 16 ms
const REBOTE = 0.55;

function FichaArrastrable({
  letra,
  tono,
  clase,
  giro,
  retraso,
}: (typeof FONDO)[number]) {
  const { t } = useIdioma();
  const ref = useRef<HTMLSpanElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const vel = useRef({ x: 0, y: 0 });
  const arrastre = useRef<{ px: number; py: number; x: number; y: number; t: number } | null>(null);
  const cuadro = useRef<number | null>(null);

  useEffect(() => () => { if (cuadro.current) cancelAnimationFrame(cuadro.current); }, []);

  function aplicar() {
    const el = ref.current;
    if (!el) return;
    el.style.translate = `${pos.current.x}px ${pos.current.y}px`;
    const inclinacion = Math.max(-18, Math.min(18, vel.current.x * 12));
    el.style.rotate = `${inclinacion}deg`;
  }

  /** Límites del movimiento para que la ficha no salga del contenedor. */
  function limites() {
    const el = ref.current!;
    const padre = (el.offsetParent as HTMLElement | null) ?? document.body;
    const caja = padre.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    // Posición de la ficha sin el desplazamiento actual.
    const izq = r.left - caja.left - pos.current.x;
    const arr = r.top - caja.top - pos.current.y;
    return {
      minX: -izq,
      maxX: caja.width - r.width - izq,
      minY: -arr,
      maxY: caja.height - r.height - arr,
    };
  }

  /** ¿Hay espacio libre (sin tarjetas ni texto encima) para la ficha centrada en (cx, cy)? */
  function libre(cx: number, cy: number, w: number, h: number, padre: Element) {
    const m = 6;
    const puntos = [[cx, cy], [cx - w / 2 + m, cy - h / 2 + m], [cx + w / 2 - m, cy - h / 2 + m], [cx - w / 2 + m, cy + h / 2 - m], [cx + w / 2 - m, cy + h / 2 - m]];
    return puntos.every(([x, y]) => {
      const debajo = document.elementFromPoint(x, y);
      return debajo === padre || Boolean(debajo?.closest("[data-ficha-fondo]"));
    });
  }

  /** Si la ficha cayó detrás del contenido, la desliza al hueco libre más cercano para que se pueda volver a agarrar. */
  function acomodar() {
    const el = ref.current;
    if (!el) return;
    const padre = el.offsetParent;
    if (!padre) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const b = limites();
    el.style.pointerEvents = "none";
    let destino: { x: number; y: number } | null = null;
    if (!libre(cx, cy, r.width, r.height, padre)) {
      buscar: for (let radio = 30; radio <= 900; radio += 30) {
        for (let k = 0; k < 16; k++) {
          const ang = (k / 16) * Math.PI * 2;
          const x = Math.max(b.minX, Math.min(b.maxX, pos.current.x + Math.cos(ang) * radio));
          const y = Math.max(b.minY, Math.min(b.maxY, pos.current.y + Math.sin(ang) * radio));
          if (libre(cx + (x - pos.current.x), cy + (y - pos.current.y), r.width, r.height, padre)) {
            destino = { x, y };
            break buscar;
          }
        }
      }
    }
    el.style.pointerEvents = "";
    if (!destino) return;
    pos.current = destino;
    el.style.transition = "translate 450ms cubic-bezier(0.34, 1.56, 0.64, 1), rotate 200ms, scale 200ms";
    aplicar();
    setTimeout(() => { el.style.transition = ""; }, 460);
  }

  function alPresionar(e: React.PointerEvent<HTMLSpanElement>) {
    if (cuadro.current) cancelAnimationFrame(cuadro.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.arrastrando = "";
    arrastre.current = { px: e.clientX, py: e.clientY, x: pos.current.x, y: pos.current.y, t: e.timeStamp };
    vel.current = { x: 0, y: 0 };
  }

  function alMover(e: React.PointerEvent<HTMLSpanElement>) {
    const a = arrastre.current;
    if (!a) return;
    const x = a.x + (e.clientX - a.px);
    const y = a.y + (e.clientY - a.py);
    const dt = Math.max(1, e.timeStamp - a.t);
    // Velocidad suavizada (px/ms) para poder lanzarla al soltar.
    vel.current = {
      x: vel.current.x * 0.6 + ((x - pos.current.x) / dt) * 0.4,
      y: vel.current.y * 0.6 + ((y - pos.current.y) / dt) * 0.4,
    };
    a.t = e.timeStamp;
    pos.current = { x, y };
    aplicar();
  }

  function alSoltar(e: React.PointerEvent<HTMLSpanElement>) {
    if (!arrastre.current) return;
    arrastre.current = null;
    const el = e.currentTarget;
    const b = limites();
    let ultimo = performance.now();

    const paso = (ahora: number) => {
      const dt = Math.min(32, ahora - ultimo);
      ultimo = ahora;
      const p = pos.current;
      const v = vel.current;
      p.x += v.x * dt;
      p.y += v.y * dt;
      // Rebota contra los bordes.
      if (p.x < b.minX) { p.x = b.minX; v.x = -v.x * REBOTE; }
      if (p.x > b.maxX) { p.x = b.maxX; v.x = -v.x * REBOTE; }
      if (p.y < b.minY) { p.y = b.minY; v.y = -v.y * REBOTE; }
      if (p.y > b.maxY) { p.y = b.maxY; v.y = -v.y * REBOTE; }
      const f = Math.pow(FRICCION, dt / 16);
      v.x *= f;
      v.y *= f;
      aplicar();
      if (Math.hypot(v.x, v.y) > 0.02) {
        cuadro.current = requestAnimationFrame(paso);
      } else {
        // Aterriza: vuelve a flotar en su nuevo lugar.
        vel.current = { x: 0, y: 0 };
        aplicar();
        delete el.dataset.arrastrando;
        cuadro.current = null;
        acomodar();
      }
    };
    cuadro.current = requestAnimationFrame(paso);
  }

  return (
    <span
      ref={ref}
      title={t.comun.arrastrame}
      data-ficha-fondo=""
      onPointerDown={alPresionar}
      onPointerMove={alMover}
      onPointerUp={alSoltar}
      onPointerCancel={alSoltar}
      className={`group absolute -z-10 cursor-grab touch-none transition-[rotate,scale] duration-200 select-none hover:scale-105 active:cursor-grabbing data-arrastrando:z-50 data-arrastrando:scale-110 ${clase}`}
    >
      <Ficha
        letra={letra}
        tamano="md"
        tono={tono}
        className="animate-flotar opacity-60 transition-opacity group-hover:opacity-90 group-data-arrastrando:opacity-100 group-data-arrastrando:[animation-play-state:paused]"
        style={{ "--giro": giro, animationDelay: retraso } as React.CSSProperties}
      />
    </span>
  );
}
