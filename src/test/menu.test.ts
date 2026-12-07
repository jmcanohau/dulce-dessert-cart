import { describe, expect, it } from "vitest";
import { cartTotals } from "@/lib/menu";

describe("cartTotals", () => {
  it("cobra envío bajo el mínimo", () => {
    expect(cartTotals([{ price: 100, qty: 1 }]).total).toBe(129);
  });
  it("envío gratis desde 250", () => {
    expect(cartTotals([{ price: 125, qty: 2 }]).delivery).toBe(0);
  });
});

import { isSelectionValid, lineKey, products, unitPrice } from "@/lib/menu";
const gelato = products.find((p) => p.id === "gelato")!;
describe("opciones", () => {
  it("gelato pide exactamente 3 sabores", () => {
    expect(isSelectionValid(gelato, { sabores: ["vai", "cho"], top: [] })).toBe(false);
    expect(isSelectionValid(gelato, { sabores: ["vai", "cho", "fre"], top: [] })).toBe(true);
  });
  it("suma extras al precio", () => {
    expect(unitPrice(gelato, { sabores: ["vai", "cho", "pis"], top: ["nuez"] })).toBe(95);
  });
  it("misma elección en distinto orden es el mismo renglón", () => {
    expect(lineKey(gelato, { sabores: ["a", "b"] })).toBe(lineKey(gelato, { sabores: ["b", "a"] }));
  });
});
