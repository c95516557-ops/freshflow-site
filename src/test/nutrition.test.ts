import { describe, expect, it } from "vitest";

import {
  applyMacroGoals,
  dayStatus,
  daysLabel,
  evaluateVerdictForGoal,
  freshness,
  progressPercent,
  recipeHeadlineForGoal,
  type Macro,
} from "@/lib/nutrition";

const macros = (protein: number, kcal: number, proteinGoal = 140, kcalGoal = 2200): Macro[] => [
  { key: "kcal", label: "Калории", unit: "ккал", eaten: kcal, goal: kcalGoal },
  { key: "protein", label: "Белки", unit: "г", eaten: protein, goal: proteinGoal },
  { key: "fat", label: "Жиры", unit: "г", eaten: 58, goal: 73 },
  { key: "carbs", label: "Углеводы", unit: "г", eaten: 190, goal: 250 },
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

describe("editable goals", () => {
  it("updates macro goals immediately and clamps non-positive values", () => {
    const updated = applyMacroGoals(macros(100, 1750), { protein: 165, kcal: 2400, fat: 0 });
    expect(updated.find((m) => m.key === "protein")?.goal).toBe(165);
    expect(updated.find((m) => m.key === "kcal")?.goal).toBe(2400);
    expect(updated.find((m) => m.key === "fat")?.goal).toBe(1);
    expect(dayStatus(updated)).toBe("Осталось добрать 65 г белка и 650 ккал до конца дня");
  });

  it("updates recipe headline from remaining protein goal", () => {
    expect(recipeHeadlineForGoal(macros(100, 1750, 160), 15, "goal", "Спасти")).toBe(
      "Закрыть 60 г белка за 15 минут",
    );
    expect(recipeHeadlineForGoal(macros(140, 2200, 140), 15, "goal", "Спасти")).toBe(
      "Поддержать цель 140 г белка за 15 минут",
    );
    expect(recipeHeadlineForGoal(macros(100, 1750, 140), 15, "rescue", "Спасти творог")).toBe(
      "Спасти творог",
    );
  });

  it("evaluates scanned products against live calorie and protein goals", () => {
    const proteinYogurt = {
      product: "Йогурт питьевой «Протеин», 250 г",
      protein: 20,
      addedSugar: 0,
      kcal: 140,
    };
    expect(evaluateVerdictForGoal(proteinYogurt, macros(100, 1750)).fits).toBe(true);
    expect(evaluateVerdictForGoal(proteinYogurt, macros(100, 1750, 140, 1800)).fits).toBe(false);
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
