import { describe, expect, it } from "vitest";

import {
  buildFreshFlowSystemPrompt,
  buildLocalFallbackReply,
  type AiChatContext,
} from "@/lib/ai-helpers";

const sampleContext: AiChatContext = {
  macros: [
    { key: "kcal", label: "Калории", unit: "ккал", eaten: 1750, goal: 2200 },
    { key: "protein", label: "Белки", unit: "г", eaten: 100, goal: 160 },
    { key: "fat", label: "Жиры", unit: "г", eaten: 58, goal: 73 },
    { key: "carbs", label: "Углеводы", unit: "г", eaten: 190, goal: 250 },
  ],
  fridge: [
    { name: "Творог 5%", daysLeft: 2 },
    { name: "Куриное филе", daysLeft: 3 },
    { name: "Гречка", daysLeft: 180 },
  ],
  recipes: [
    {
      title: "Запечённый лосось с лимоном и зеленью",
      meta: "46 г белка · 490 ккал · 20 минут",
      have: ["зелень"],
      buy: ["филе лосося", "лимон"],
    },
    {
      title: "Ролл с куриным филе, авокадо и томатами",
      meta: "38 г белка · 460 ккал · 12 минут",
      have: ["куриное филе", "зелень"],
      buy: ["тортилья", "авокадо", "томаты"],
    },
  ],
};

describe("AI assistant helpers", () => {
  it("builds system prompt with live macros and fridge items", () => {
    const prompt = buildFreshFlowSystemPrompt(sampleContext);
    expect(prompt).toContain("Белки: 100 / 160 г");
    expect(prompt).toContain("Осталось добрать 60 г белка и 450 ккал до конца дня");
    expect(prompt).toContain("Творог 5% (осталось 2 дня, статус: срочно)");
  });

  it("produces contextual and non-repetitive local fallback answers", () => {
    const fridgeReply = buildLocalFallbackReply(
      "Что приготовить из того, что портится?",
      sampleContext,
    );
    expect(fridgeReply).toContain("Творог 5%");

    const shopReply = buildLocalFallbackReply("Что купить в магазине?", sampleContext);
    expect(shopReply).toContain("филе лосося");

    const r1 = buildLocalFallbackReply("тест 1", sampleContext, []);
    const r2 = buildLocalFallbackReply("тест 2", sampleContext, [
      { role: "user", content: "тест 1" },
      { role: "assistant", content: r1 },
    ]);
    expect(r1).not.toBe(r2);
  });
});
