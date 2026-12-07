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
