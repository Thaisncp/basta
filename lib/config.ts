// Reglas del juego (tomadas del prototipo en Google Sheets) y opciones configurables de cada partida.

export type Idioma = "es" | "en";

/** Categorías que se pueden elegir al crear la partida. */
export const CATALOGO = [
  { id: "nombre", icono: "🙋", es: "Nombre", en: "Name" },
  { id: "apellido", icono: "🪪", es: "Apellido", en: "Last name" },
  { id: "ciudad", icono: "🌎", es: "Ciudad o país", en: "City or country" },
  { id: "color", icono: "🎨", es: "Color", en: "Color" },
  { id: "fruta", icono: "🍓", es: "Fruta", en: "Fruit" },
  { id: "animal", icono: "🐾", es: "Animal", en: "Animal" },
  { id: "cosa", icono: "📦", es: "Cosa", en: "Thing" },
  { id: "comida", icono: "🍕", es: "Comida", en: "Food" },
  { id: "marca", icono: "🏷️", es: "Marca", en: "Brand" },
  { id: "profesion", icono: "👷", es: "Profesión", en: "Job" },
  { id: "deporte", icono: "⚽", es: "Deporte", en: "Sport" },
  { id: "pelicula", icono: "🎬", es: "Película o serie", en: "Movie or show" },
  { id: "famoso", icono: "⭐", es: "Famoso", en: "Celebrity" },
  { id: "cuerpo", icono: "🦴", es: "Parte del cuerpo", en: "Body part" },
  { id: "instrumento", icono: "🎸", es: "Instrumento", en: "Instrument" },
  { id: "planta", icono: "🌿", es: "Flor o planta", en: "Flower or plant" },
  { id: "cancion", icono: "🎵", es: "Canción o cantante", en: "Song or singer" },
  { id: "verbo", icono: "🏃", es: "Verbo", en: "Verb" },
] as const;

/** Una categoría de la partida: del catálogo (solo `id`) o propia (con `nombre`). */
export interface Categoria {
  id: string;
  nombre?: string;
}

/** Categoría lista para mostrar, ya en el idioma de quien la ve. */
export interface CategoriaVista {
  id: string;
  nombre: string;
  icono: string;
}

export const MIN_JUGADORES = 2;
export const MAX_JUGADORES = 8;

/** Color de cada jugador según su puesto (fondo y canto 3D). */
const COLORES_JUGADOR = [
  ["#2973b2", "#1d5689"],
  ["#48a6a7", "#1f6061"],
  ["#e0505a", "#b83a43"],
  ["#e8a33d", "#b87a1f"],
  ["#8b6fd6", "#6650ad"],
  ["#d9628f", "#a8466c"],
  ["#5b8c3a", "#436a29"],
  ["#102a43", "#000000"],
] as const;
export function colorJugador(slot: number) {
  const [fondo, canto] = COLORES_JUGADOR[(slot - 1 + COLORES_JUGADOR.length) % COLORES_JUGADOR.length];
  return { fondo, canto };
}

export const ICONO_PROPIA = "✨";
export const MIN_CATEGORIAS = 3;
export const MAX_CATEGORIAS = 12;
export const MAX_NOMBRE_CATEGORIA = 24;
export const OPCIONES_RONDAS = [null, 3, 5, 10] as const; // null = sin límite

export interface ConfigPartida {
  categorias: Categoria[];
  rondas: number | null; // al llegar a este número se termina la partida
  exigirTodo: boolean; // true = solo se grita ¡Basta! con todas las categorías llenas
  letrasDificiles: boolean; // true = también pueden salir K, Q, W, X, Y, Z
}

export const CONFIG_BASE: ConfigPartida = {
  categorias: ["nombre", "apellido", "ciudad", "color", "fruta", "animal", "cosa"].map((id) => ({ id })),
  rondas: null,
  exigirTodo: true,
  letrasDificiles: false,
};

/** Configuración de una partida, con valores por defecto para las partidas creadas antes de existir esta opción. */
export function configDe(p: { config?: Partial<ConfigPartida> | null }): ConfigPartida {
  const c = p.config ?? {};
  return {
    categorias: c.categorias?.length ? c.categorias : CONFIG_BASE.categorias,
    rondas: c.rondas ?? null,
    exigirTodo: c.exigirTodo ?? true,
    letrasDificiles: c.letrasDificiles ?? false,
  };
}

export function verCategoria(c: Categoria, idioma: Idioma): CategoriaVista {
  const delCatalogo = CATALOGO.find((x) => x.id === c.id);
  if (delCatalogo) return { id: c.id, nombre: delCatalogo[idioma], icono: delCatalogo.icono };
  return { id: c.id, nombre: c.nombre ?? c.id, icono: ICONO_PROPIA };
}

// Letras que pueden salir. No se repite ninguna hasta que salgan todas.
const LETRAS_NORMALES = "ABCDEFGHIJLMNOPRSTUV".split("");
const LETRAS_DIFICILES = "KQWXYZ".split("");

export function letrasDe(config: ConfigPartida): string[] {
  return config.letrasDificiles ? [...LETRAS_NORMALES, ...LETRAS_DIFICILES].sort() : LETRAS_NORMALES;
}

export const PUNTOS = {
  unica: 100, // respuesta válida distinta a la del rival
  repetida: 50, // misma respuesta que el rival
  invalida: 0, // vacía o no empieza con la letra
} as const;

// Valores que se pueden elegir al corregir (igual que en la hoja).
export const OPCIONES_CORRECCION = [0, 50, 100] as const;

export const MAX_CARACTERES = 40;
