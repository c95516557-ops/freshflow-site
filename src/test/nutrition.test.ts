import { describe, expect, it } from "vitest";

import { dayStatus, daysLabel, freshness, progressPercent, type Macro } from "@/lib/nutrition";

const macros = (protein: number, kcal: number): Macro[] => [
  { key: "kcal", label: "Калории", unit: "ккал", eaten: kcal, goal: 2200 },
  { key: "protein", label: "Белки", unit: "г", eaten: protein, goal: 140 },
];

describe("day status", () => {
  it("says how much protein and calories are left", () => {
    expect(dayStatus(macros(100, 1750))).toBe(
      "Осталось добрать 40 г белка и 450 ккал до конца дня",
    );
  });

  it("never shows a negative remainder once the goal is passed", () => {
    expect(dayStatus(macros(150, 2300))).toBe("Цель на сегодня закрыта");
    expect(progressPercent(150, 140)).toBe(100);
  });
});

describe("fridge freshness", () => {
  it("marks 2 days red, 3 days yellow and 180 days green", () => {
    expect(freshness(2)).toBe("urgent");
    expect(freshness(3)).toBe("soon");
    expect(freshness(180)).toBe("fresh");
  });

  it("declines days in Russian", () => {
    expect(daysLabel(1)).toBe("1 день");
    expect(daysLabel(2)).toBe("2 дня");
    expect(daysLabel(180)).toBe("180 дней");
  });
});
