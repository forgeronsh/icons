import { describe, expect, it } from "vitest";
import { columnCount, keyStep, TILE_SIZES } from "./grid";

describe("the grid", () => {
  it("counts the columns of a computed template", () => {
    expect(columnCount("120px 120px 120px")).toBe(3);
    expect(columnCount("none")).toBe(1);
    expect(columnCount("")).toBe(1);
  });

  it("moves by one tile sideways and by a row up and down", () => {
    expect(keyStep("ArrowRight", 6)).toBe(1);
    expect(keyStep("ArrowLeft", 6)).toBe(-1);
    expect(keyStep("ArrowDown", 6)).toBe(6);
    expect(keyStep("ArrowUp", 6)).toBe(-6);
    expect(keyStep("Enter", 6)).toBe(0);
  });

  it("draws at multiples of the 12-pixel grid", () => {
    for (const size of Object.values(TILE_SIZES)) expect(size % 12).toBe(0);
  });
});
