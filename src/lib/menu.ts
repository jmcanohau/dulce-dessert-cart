import cake from "@/assets/cake.jpg";
import cheesecake from "@/assets/cheesecake.jpg";
import churros from "@/assets/churros.jpg";
import flan from "@/assets/flan.jpg";
import macarons from "@/assets/macarons.jpg";
import icecream from "@/assets/icecream.jpg";

export type Category = "Todos" | "Pasteles" | "Mexicanos" | "Helados" | "Galletas";
export const categories: { name: Category; emoji: string }[] = [
  { name: "Todos", emoji: "✨" },
  { name: "Pasteles", emoji: "🍰" },
  { name: "Mexicanos", emoji: "🌮" },
  { name: "Helados", emoji: "🍨" },
  { name: "Galletas", emoji: "🍪" },
];

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: Exclude<Category, "Todos">;
  rating: number;
  time: string;
  popular?: boolean;
  options?: OptionGroup[];
}

export interface OptionChoice { id: string; name: string; price?: number }
export interface OptionGroup { id: string; name: string; min: number; max: number; choices: OptionChoice[] }
export type Selection = Record<string, string[]>;

/** Valid when every group has between min and max choices picked. */
export function isSelectionValid(p: Product, sel: Selection) {
  return (p.options ?? []).every((g) => {
    const n = (sel[g.id] ?? []).length;
    return n >= g.min && n <= g.max;
  });
}

export function unitPrice(p: Product, sel: Selection) {
  return (p.options ?? []).reduce(
    (sum, g) => sum + (sel[g.id] ?? []).reduce((s, id) => s + (g.choices.find((c) => c.id === id)?.price ?? 0), 0),
    p.price,
  );
}

export function selectionLabel(p: Product, sel: Selection) {
  return (p.options ?? [])
    .flatMap((g) => (sel[g.id] ?? []).map((id) => g.choices.find((c) => c.id === id)?.name ?? ""))
    .filter(Boolean)
    .join(", ");
}

export function lineKey(p: Product, sel: Selection) {
  return p.id + "|" + (p.options ?? []).map((g) => [...(sel[g.id] ?? [])].sort().join("+")).join("|");
}

export const products: Product[] = [
  { id: "choco", name: "Pastel de Chocolate", description: "Tres capas de bizcocho húmedo con ganache de chocolate amargo.", price: 89, image: cake, category: "Pasteles", rating: 4.9, time: "20-30 min", popular: true,
    options: [{ id: "size", name: "Tamaño", min: 1, max: 1, choices: [{ id: "reb", name: "Rebanada" }, { id: "med", name: "Mediano (8 personas)", price: 260 }, { id: "gde", name: "Grande (16 personas)", price: 480 }] }] },
  { id: "cheese", name: "Cheesecake de Fresa", description: "Estilo New York con base de galleta y fresas frescas.", price: 79, image: cheesecake, category: "Pasteles", rating: 4.8, time: "20-30 min", popular: true,
    options: [{ id: "salsa", name: "Salsa", min: 1, max: 1, choices: [{ id: "fresa", name: "Fresa" }, { id: "frutos", name: "Frutos rojos", price: 10 }, { id: "cajeta", name: "Cajeta", price: 10 }] }] },
  { id: "churros", name: "Churros con Chocolate", description: "6 churros recién hechos con azúcar, canela y dip de chocolate.", price: 65, image: churros, category: "Mexicanos", rating: 4.7, time: "15-25 min",
    options: [{ id: "dip", name: "Dip", min: 1, max: 1, choices: [{ id: "choc", name: "Chocolate" }, { id: "cajeta", name: "Cajeta" }, { id: "lechera", name: "Lechera" }] }] },
  { id: "flan", name: "Flan Napolitano", description: "Receta de la abuela, cremoso y bañado en caramelo.", price: 55, image: flan, category: "Mexicanos", rating: 4.9, time: "15-25 min", popular: true },
  { id: "macarons", name: "Caja de Macarons", description: "8 macarons de sabores surtidos: frambuesa, pistache, vainilla y más.", price: 120, image: macarons, category: "Galletas", rating: 4.6, time: "25-35 min" },
  { id: "gelato", name: "Gelato Triple", description: "Tres bolas de gelato artesanal con toppings a elegir.", price: 75, image: icecream, category: "Helados", rating: 4.8, time: "15-20 min",
    options: [
      { id: "sabores", name: "Sabores", min: 3, max: 3, choices: [{ id: "vai", name: "Vainilla" }, { id: "cho", name: "Chocolate" }, { id: "fre", name: "Fresa" }, { id: "lim", name: "Limón" }, { id: "pis", name: "Pistache", price: 10 }] },
      { id: "top", name: "Toppings", min: 0, max: 3, choices: [{ id: "chis", name: "Chispas de chocolate", price: 8 }, { id: "nuez", name: "Nuez", price: 10 }, { id: "fresas", name: "Fresas", price: 12 }, { id: "salsa", name: "Salsa de chocolate", price: 8 }] },
    ] },
];

export const DELIVERY_FEE = 29;
export const FREE_DELIVERY_FROM = 250;

export function cartTotals(items: { price: number; qty: number }[]) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { subtotal, delivery, total: subtotal + delivery };
}

export const money = (n: number) => `$${n.toFixed(0)}`;

export type Coupon = { code: string; label: string; kind: "percent" | "delivery"; value: number };
export const coupons: Coupon[] = [
  { code: "CHIKI10", label: "10% de descuento", kind: "percent", value: 10 },
  { code: "ENVIOGRATIS", label: "Envío gratis", kind: "delivery", value: 0 },
];
export const findCoupon = (code: string) => coupons.find((c) => c.code === code.trim().toUpperCase());

/** Cart totals with an optional coupon applied. */
export function checkoutTotals(items: { price: number; qty: number }[], coupon?: Coupon) {
  const base = cartTotals(items);
  const discount = coupon?.kind === "percent" ? Math.round((base.subtotal * coupon.value) / 100) : 0;
  const delivery = coupon?.kind === "delivery" ? 0 : base.delivery;
  return { subtotal: base.subtotal, discount, delivery, total: base.subtotal - discount + delivery };
}
