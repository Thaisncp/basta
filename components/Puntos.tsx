/** Ficha de puntos: 100 acento, 50 cielo, 0 neutra. */
export default function Puntos({ valor, grande = false }: { valor: number; grande?: boolean }) {
  const color =
    valor >= 100
      ? "bg-acento-oscuro text-white shadow-[0_2px_0_var(--color-acento-borde)]"
      : valor >= 50
        ? "bg-cielo text-tinta shadow-[0_2px_0_var(--color-cielo-oscuro)]"
        : "bg-borde text-tinta-suave shadow-[0_2px_0_var(--color-borde-fuerte)]";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold tabular-nums ${color} ${
        grande ? "min-w-16 px-3 py-1 text-lg" : "min-w-10 px-2 py-0.5 text-sm"
      }`}
    >
      {valor}
    </span>
  );
}
