import { describe, expect, it } from "vitest";
import { arrivalTone } from "./arrivalTone";

describe("arrivalTone", () => {
  it.each([
    [40, "ok"],
    [15, "ok"],
    [14, "low"],
    [10, "low"],
    [9, "crit"],
    [5, "crit"],
    [0, "crit"],
  ])("%i %% es %s", (pct, tone) => {
    expect(arrivalTone(pct)).toBe(tone);
  });

  it("usa el número que se ve: 9,6 % se muestra como 10 % y no es crítico", () => {
    expect(arrivalTone(9.6)).toBe("low");
    expect(arrivalTone(9.4)).toBe("crit");
  });
});
