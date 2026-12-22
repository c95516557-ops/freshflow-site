import chickenWrapPhoto from "@/assets/chicken-wrap.jpg";
import greenBowlPhoto from "@/assets/green-bowl.jpg";
import salmonLemonPhoto from "@/assets/salmon-lemon.jpg";
import turkeySaladPhoto from "@/assets/turkey-salad.jpg";
import type { Macro, MacroGoals, ProductNutritionSample } from "@/lib/nutrition";

export const APP_NAME = "FreshFlow";

export const todayMacros: Macro[] = [
  { key: "kcal", label: "Калории", unit: "ккал", eaten: 1750, goal: 2200 },
  { key: "protein", label: "Белки", unit: "г", eaten: 100, goal: 140 },
  { key: "fat", label: "Жиры", unit: "г", eaten: 58, goal: 73 },
  { key: "carbs", label: "Углеводы", unit: "г", eaten: 190, goal: 250 },
];

export const defaultGoals: MacroGoals = {
  kcal: 2200,
  protein: 140,
  fat: 73,
  carbs: 250,
};

export const goalPresets: { id: string; label: string; goals: MacroGoals }[] = [
  {
    id: "deficit",
    label: "Лёгкий дефицит",
    goals: { kcal: 1850, protein: 130, fat: 60, carbs: 195 },
  },
  {
    id: "balance",
    label: "Баланс (140 г)",
    goals: defaultGoals,
  },
  {
    id: "muscle",
    label: "Набор белка",
    goals: { kcal: 2600, protein: 175, fat: 85, carbs: 285 },
  },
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
  id: string;
  mode: "goal" | "rescue";
  headline: string;
  title: string;
  minutes: number;
  protein: number;
  kcal: number;
  meta: string;
  image: string;
  have: string[];
  buy: string[];
  price?: string;
};

export const goalRecipes: Recipe[] = [
  {
    id: "turkey-salad",
    mode: "goal",
    headline: "Закрыть 40 г белка за 15 минут",
    title: "Тёплый салат с индейкой и творогом",
    minutes: 15,
    protein: 42,
    kcal: 410,
    meta: "42 г белка · 410 ккал · 15 минут",
    image: turkeySaladPhoto,
    have: ["огурцы", "зелень", "творог 5%"],
    buy: ["филе индейки", "листья салата"],
    price: "380 ₽",
  },
  {
    id: "chicken-wrap",
    mode: "goal",
    headline: "Закрыть 40 г белка за 12 минут",
    title: "Ролл с куриным филе, авокадо и томатами",
    minutes: 12,
    protein: 38,
    kcal: 460,
    meta: "38 г белка · 460 ккал · 12 минут",
    image: chickenWrapPhoto,
    have: ["куриное филе", "зелень"],
    buy: ["тортилья", "авокадо", "томаты"],
    price: "340 ₽",
  },
  {
    id: "salmon-lemon",
    mode: "goal",
    headline: "Закрыть 40 г белка за 20 минут",
    title: "Запечённый лосось с лимоном и зеленью",
    minutes: 20,
    protein: 46,
    kcal: 490,
    meta: "46 г белка · 490 ккал · 20 минут",
    image: salmonLemonPhoto,
    have: ["зелень"],
    buy: ["филе лосося", "лимон"],
    price: "620 ₽",
  },
  {
    id: "green-bowl",
    mode: "goal",
    headline: "Закрыть 40 г белка за 15 минут",
    title: "Боул с крупой, авокадо и бобами эдамаме",
    minutes: 15,
    protein: 34,
    kcal: 480,
    meta: "34 г белка · 480 ккал · 15 минут",
    image: greenBowlPhoto,
    have: ["огурцы", "зелень", "гречка"],
    buy: ["авокадо", "эдамаме", "тофу или темпе"],
    price: "420 ₽",
  },
];

export const rescueRecipe: Recipe = {
  id: "rescue",
  mode: "rescue",
  headline: "Спасти творог и филе за 15 минут",
  title: "Тёплый салат с куриным филе и творогом",
  minutes: 15,
  protein: 44,
  kcal: 430,
  meta: "44 г белка · 430 ккал · 15 минут",
  image: turkeySaladPhoto,
  have: ["творог 5%", "куриное филе", "огурцы", "зелень"],
  buy: [],
};

export type Verdict = { product: string; fits: boolean; reasons: string[] };

export const productSamples: ProductNutritionSample[] = [
  {
    product: "Йогурт питьевой «Протеин», 250 г",
    protein: 20,
    addedSugar: 0,
    kcal: 140,
  },
  {
    product: "Сырок глазированный, 40 г",
    protein: 3,
    addedSugar: 11,
    kcal: 165,
    extraReason: "Растительные жиры в составе",
  },
];
