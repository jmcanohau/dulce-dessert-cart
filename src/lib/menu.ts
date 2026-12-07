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
}

export const products: Product[] = [
  { id: "choco", name: "Pastel de Chocolate", description: "Tres capas de bizcocho húmedo con ganache de chocolate amargo.", price: 89, image: cake, category: "Pasteles", rating: 4.9, time: "20-30 min", popular: true },
  { id: "cheese", name: "Cheesecake de Fresa", description: "Estilo New York con base de galleta y fresas frescas.", price: 79, image: cheesecake, category: "Pasteles", rating: 4.8, time: "20-30 min", popular: true },
  { id: "churros", name: "Churros con Chocolate", description: "6 churros recién hechos con azúcar, canela y dip de chocolate.", price: 65, image: churros, category: "Mexicanos", rating: 4.7, time: "15-25 min" },
  { id: "flan", name: "Flan Napolitano", description: "Receta de la abuela, cremoso y bañado en caramelo.", price: 55, image: flan, category: "Mexicanos", rating: 4.9, time: "15-25 min", popular: true },
  { id: "macarons", name: "Caja de Macarons", description: "8 macarons de sabores surtidos: frambuesa, pistache, vainilla y más.", price: 120, image: macarons, category: "Galletas", rating: 4.6, time: "25-35 min" },
  { id: "gelato", name: "Gelato Triple", description: "Tres bolas de gelato artesanal con toppings a elegir.", price: 75, image: icecream, category: "Helados", rating: 4.8, time: "15-20 min" },
];

export const DELIVERY_FEE = 29;
export const FREE_DELIVERY_FROM = 250;

export function cartTotals(items: { price: number; qty: number }[]) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { subtotal, delivery, total: subtotal + delivery };
}

export const money = (n: number) => `$${n.toFixed(0)}`;
