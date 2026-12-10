import { describe, expect, it } from "vitest";
import { BOX_SIZES, addTreat, boxCount, boxPieces, boxTotal, removeTreat } from "@/lib/box";

describe("armar caja", () => {
  it("ofrece cajas de 4, 6, 9 y 12 piezas", () => {
    expect(BOX_SIZES).toEqual([4, 6, 9, 12]);
  });

  it("no permite agregar más piezas que la capacidad elegida", () => {
    let picks = {};
    for (let index = 0; index < 5; index += 1) picks = addTreat(picks, "galleta-chispas", 4);
    expect(boxCount(picks)).toBe(4);
  });

  it("llena los espacios visibles con cada pieza seleccionada", () => {
    const picks = addTreat(addTreat({}, "cup-vainilla", 4), "dona-fresa", 4);
    expect(boxPieces(picks).map((piece) => piece.id)).toEqual(["cup-vainilla", "dona-fresa"]);
  });

  it("quitar una pieza libera un espacio", () => {
    const picks = addTreat(addTreat({}, "cup-vainilla", 4), "cup-vainilla", 4);
    expect(boxCount(removeTreat(picks, "cup-vainilla"))).toBe(1);
  });

  it("suma el precio de cada pieza de la caja", () => {
    const picks = addTreat(addTreat({}, "cup-vainilla", 4), "dona-fresa", 4);
    expect(boxTotal(picks)).toBe(52);
  });
});
