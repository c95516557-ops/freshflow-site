// Pure rules for the daily nutrition widget and fridge freshness.

export type Macro = {
  key: "kcal" | "protein" | "fat" | "carbs";
  label: string;
  unit: string;
  eaten: number;
  goal: number;
};

export type Freshness = "urgent" | "soon" | "fresh";

/** How much is still missing to reach the goal; never negative. */
export function remaining(eaten: number, goal: number): number {
  return Math.max(0, goal - eaten);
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
