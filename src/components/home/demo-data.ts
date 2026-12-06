import type { Macro } from "@/lib/nutrition";

export const APP_NAME = "FreshFlow";
export const GOAL_LABEL = "Цель: 140 г белка";

export const todayMacros: Macro[] = [
  { key: "kcal", label: "Калории", unit: "ккал", eaten: 1750, goal: 2200 },
  { key: "protein", label: "Белки", unit: "г", eaten: 100, goal: 140 },
  { key: "fat", label: "Жиры", unit: "г", eaten: 58, goal: 73 },
  { key: "carbs", label: "Углеводы", unit: "г", eaten: 190, goal: 250 },
];

export type FridgeItem = { id: string; name: string; daysLeft: number };

export const initialFridge: FridgeItem[] = [
  { id: "tvorog", name: "Творог 5%", daysLeft: 2 },
  { id: "chicken", name: "Куриное филе", daysLeft: 3 },
  { id: "greens", name: "Зелень", daysLeft: 4 },
  { id: "cucumber", name: "Огурцы", daysLeft: 5 },
  { id: "buckwheat", name: "Гречка", daysLeft: 180 },
];

export const demoReceipt: FridgeItem[] = [
  { id: "spinach", name: "Шпинат", daysLeft: 4 },
  { id: "yogurt", name: "Греческий йогурт 2%", daysLeft: 6 },
  { id: "eggs", name: "Яйца С1", daysLeft: 21 },
];

export type Recipe = {
  id: "goal" | "rescue";
  headline: string;
  title: string;
  meta: string;
  have: string[];
  buy: string[];
  price?: string;
};

export const recipes: Record<Recipe["id"], Recipe> = {
  goal: {
    id: "goal",
    headline: "Закрыть 40 г белка за 15 минут",
    title: "Тёплый салат с индейкой и творогом",
    meta: "42 г белка · 410 ккал · 15 минут",
    have: ["огурцы", "зелень", "творог 5%"],
    buy: ["филе индейки", "листья салата"],
    price: "380 ₽",
  },
  rescue: {
    id: "rescue",
    headline: "Спасти творог и филе за 15 минут",
    title: "Тёплый салат с куриным филе и творогом",
    meta: "44 г белка · 430 ккал · 15 минут",
    have: ["творог 5%", "куриное филе", "огурцы", "зелень"],
    buy: [],
  },
};

export type Verdict = { product: string; fits: boolean; reasons: string[] };

export const productVerdicts: Verdict[] = [
  {
    product: "Йогурт питьевой «Протеин», 250 г",
    fits: true,
    reasons: ["20 г белка в порции", "Без добавленного сахара", "140 ккал — вписывается в остаток дня"],
  },
  {
    product: "Сырок глазированный, 40 г",
    fits: false,
    reasons: ["Всего 3 г белка в порции", "11 г добавленного сахара", "Растительные жиры в составе"],
  },
];
