import { CATEGORIAS, EXIGIR_TODO_LLENO, PUNTOS } from "@/lib/config";

const PASOS = [
  { icono: "🎲", titulo: "Sale una letra", texto: "Cada ronda se sortea una letra al azar." },
  { icono: "✍️", titulo: "Llena las categorías", texto: "Todas tus respuestas deben empezar con esa letra." },
  {
    icono: "✋",
    titulo: "¡Grita Basta!",
    texto: EXIGIR_TODO_LLENO ? "Cuando completes todo, detén la ronda para los dos." : "Detén la ronda cuando quieras.",
  },
];

/** Panel con las reglas del juego, para acompañar la sala de espera. */
export default function Reglas() {
  return (
    <aside className="tarjeta animate-subir space-y-6 bg-white/85 backdrop-blur [animation-delay:.15s] sm:p-8!">
      <div>
        <p className="etiqueta">Mientras esperas</p>
        <h2 className="titulo text-2xl">¿Cómo se juega?</h2>
      </div>

      <ol className="space-y-3">
        {PASOS.map((p, i) => (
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
        <p className="etiqueta">Categorías</p>
        <ul className="flex flex-wrap gap-2">
          {CATEGORIAS.map((c) => (
            <li key={c.id} className="rounded-full bg-acento-suave px-3 py-1 text-sm font-bold text-acento-oscuro">
              {c.icono} {c.nombre}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2">
        <p className="etiqueta">Puntaje</p>
        <TablaPuntaje />
      </div>
    </aside>
  );
}

/** Qué vale cada respuesta. */
export function TablaPuntaje() {
  return (
    <ul className="grid grid-cols-3 gap-2 text-center">
      <li className="rounded-2xl bg-acento-oscuro px-2 py-3 text-white shadow-[0_4px_0_var(--color-acento-borde)]">
        <span className="block font-display text-2xl font-bold">{PUNTOS.unica}</span>
        <span className="block text-xs leading-tight font-bold text-white/85">Respuesta única</span>
      </li>
      <li className="rounded-2xl bg-cielo px-2 py-3 text-tinta shadow-[0_4px_0_var(--color-cielo-oscuro)]">
        <span className="block font-display text-2xl font-bold">{PUNTOS.repetida}</span>
        <span className="block text-xs leading-tight font-bold text-tinta/70">Igual al rival</span>
      </li>
      <li className="rounded-2xl bg-borde px-2 py-3 text-tinta-suave shadow-[0_4px_0_var(--color-borde-fuerte)]">
        <span className="block font-display text-2xl font-bold">{PUNTOS.invalida}</span>
        <span className="block text-xs leading-tight font-bold">Vacía o inválida</span>
      </li>
    </ul>
  );
}
