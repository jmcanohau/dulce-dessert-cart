export const BOX_SIZES = [4, 6, 9, 12] as const;
export type BoxSize = (typeof BOX_SIZES)[number];
export type TreatKind = "Cupcakes" | "Galletas" | "Donas";

export interface Treat {
  id: string;
  name: string;
  kind: TreatKind;
  emoji: string;
  price: number;
}

export type BoxPicks = Record<string, number>;

export const treats: Treat[] = [
  { id: "cup-vainilla", name: "Vainilla con fresa", kind: "Cupcakes", emoji: "🧁", price: 28 },
  { id: "cup-chocolate", name: "Chocolate intenso", kind: "Cupcakes", emoji: "🧁", price: 28 },
  { id: "cup-red", name: "Red velvet", kind: "Cupcakes", emoji: "🧁", price: 30 },
  { id: "galleta-chispas", name: "Chispas de chocolate", kind: "Galletas", emoji: "🍪", price: 18 },
  { id: "galleta-avena", name: "Avena y canela", kind: "Galletas", emoji: "🍪", price: 18 },
  { id: "galleta-red", name: "Red velvet", kind: "Galletas", emoji: "🍪", price: 20 },
  { id: "dona-glaseada", name: "Glaseada clásica", kind: "Donas", emoji: "🍩", price: 22 },
  { id: "dona-chocolate", name: "Chocolate y chispas", kind: "Donas", emoji: "🍩", price: 22 },
  { id: "dona-fresa", name: "Fresa y confeti", kind: "Donas", emoji: "🍩", price: 24 },
];

export function boxCount(picks: BoxPicks) {
  return Object.values(picks).reduce((sum, qty) => sum + qty, 0);
}

export function boxTotal(picks: BoxPicks) {
  return treats.reduce((sum, treat) => sum + (picks[treat.id] ?? 0) * treat.price, 0);
}

/** Adds one piece without ever exceeding the selected box capacity. */
export function addTreat(picks: BoxPicks, id: string, size: BoxSize): BoxPicks {
  if (!treats.some((treat) => treat.id === id) || boxCount(picks) >= size) return picks;
  return { ...picks, [id]: (picks[id] ?? 0) + 1 };
}

export function removeTreat(picks: BoxPicks, id: string): BoxPicks {
  const qty = picks[id] ?? 0;
  if (qty <= 1) {
    const next = { ...picks };
    delete next[id];
    return next;
  }
  return { ...picks, [id]: qty - 1 };
}

/** Pieces in stable flavor order, ready to fill the visible box slots. */
export function boxPieces(picks: BoxPicks) {
  return treats.flatMap((treat) => Array.from({ length: picks[treat.id] ?? 0 }, () => treat));
}

export function boxSummary(picks: BoxPicks) {
  return treats
    .filter((treat) => (picks[treat.id] ?? 0) > 0)
    .map((treat) => `${picks[treat.id]}× ${treat.name}`)
    .join(" · ");
}

export interface BuiltBox {
  size: BoxSize;
  picks: BoxPicks;
  total: number;
  summary: string;
}
