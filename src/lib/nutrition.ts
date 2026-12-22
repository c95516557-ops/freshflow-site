// Pure rules for the daily nutrition widget and fridge freshness.

export type Macro = {
  key: "kcal" | "protein" | "fat" | "carbs";
  label: string;
  unit: string;
  eaten: number;
  goal: number;
};

export type Freshness = "urgent" | "soon" | "fresh";

export type MacroGoals = Record<Macro["key"], number>;

export type ProductNutritionSample = {
  product: string;
  protein: number;
  addedSugar: number;
  kcal: number;
  extraReason?: string;
};

/** How much is still missing to reach the goal; never negative. */
export function remaining(eaten: number, goal: number): number {
  return Math.max(0, goal - eaten);
}

/** Extracts current goal values keyed by macro key. */
export function extractGoals(macros: Macro[]): MacroGoals {
  return {
    kcal: macros.find((m) => m.key === "kcal")?.goal ?? 2200,
    protein: macros.find((m) => m.key === "protein")?.goal ?? 140,
    fat: macros.find((m) => m.key === "fat")?.goal ?? 73,
    carbs: macros.find((m) => m.key === "carbs")?.goal ?? 250,
  };
}

/** Returns updated macros with sanitized positive goals. */
export function applyMacroGoals(macros: Macro[], patch: Partial<MacroGoals>): Macro[] {
  return macros.map((macro) => {
    const next = patch[macro.key];
    if (next === undefined || !Number.isFinite(next)) return macro;
    return { ...macro, goal: Math.max(1, Math.round(next)) };
  });
}

/** Dynamic recipe headline tied to remaining protein goal. */
export function recipeHeadlineForGoal(
  macros: Macro[],
  minutes: number,
  mode: "goal" | "rescue",
  rescueHeadline: string,
): string {
  if (mode === "rescue") return rescueHeadline;
  const protein = macros.find((m) => m.key === "protein");
  const proteinLeft = protein ? remaining(protein.eaten, protein.goal) : 0;
  if (proteinLeft > 0) return `Закрыть ${proteinLeft} г белка за ${minutes} минут`;
  const goal = protein?.goal ?? 0;
  return `Поддержать цель ${goal} г белка за ${minutes} минут`;
}

/** Evaluates a scanned product against the user's current macro goals and remaining budget. */
export function evaluateVerdictForGoal(
  sample: ProductNutritionSample,
  macros: Macro[],
): { product: string; fits: boolean; reasons: string[] } {
  const kcal = macros.find((m) => m.key === "kcal");
  const protein = macros.find((m) => m.key === "protein");
  const kcalLeft = kcal ? remaining(kcal.eaten, kcal.goal) : sample.kcal;
  const proteinGoal = protein?.goal ?? 140;

  const fitsKcal = kcalLeft >= sample.kcal;
  const highProtein = sample.protein >= Math.max(12, Math.round(proteinGoal * 0.1));
  const lowSugar = sample.addedSugar <= 5;
  const fits = fitsKcal && highProtein && lowSugar;

  const reasons: string[] = [
    sample.protein >= 10
      ? `${sample.protein} г белка в порции`
      : `Всего ${sample.protein} г белка в порции`,
    sample.addedSugar === 0
      ? "Без добавленного сахара"
      : `${sample.addedSugar} г добавленного сахара`,
  ];

  if (sample.extraReason) {
    reasons.push(sample.extraReason);
  } else if (kcalLeft === 0) {
    reasons.push(`${sample.kcal} ккал — дневной лимит калорий уже закрыт`);
  } else if (fitsKcal) {
    reasons.push(`${sample.kcal} ккал — вписывается в остаток дня`);
  } else {
    reasons.push(`${sample.kcal} ккал — превышает остаток дня (${kcalLeft} ккал)`);
  }

  return { product: sample.product, fits, reasons };
}

/** Share of the goal reached, capped at 100. */
export function progressPercent(eaten: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((eaten / goal) * 100));
}

/** One-line live status: what is left of protein and calories today. */
export function dayStatus(macros: Macro[]): string {
  const protein = macros.find((m) => m.key === "protein");
  const kcal = macros.find((m) => m.key === "kcal");
  const proteinLeft = protein ? remaining(protein.eaten, protein.goal) : 0;
  const kcalLeft = kcal ? remaining(kcal.eaten, kcal.goal) : 0;
  if (proteinLeft === 0 && kcalLeft === 0) return "Цель на сегодня закрыта";
  const parts: string[] = [];
  if (proteinLeft > 0) parts.push(`${proteinLeft} г белка`);
  if (kcalLeft > 0) parts.push(`${kcalLeft} ккал`);
  return `Осталось добрать ${parts.join(" и ")} до конца дня`;
}

/** Red up to 2 days left, yellow up to 5, green after that. */
export function freshness(daysLeft: number): Freshness {
  if (daysLeft <= 2) return "urgent";
  if (daysLeft <= 5) return "soon";
  return "fresh";
}

/** Russian plural for "день". */
export function daysLabel(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} день`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} дня`;
  return `${n} дней`;
}
