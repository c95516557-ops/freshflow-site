import { dayStatus, daysLabel, freshness, remaining, type Macro } from "./nutrition";

export const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
export const GROQ_FAST_MODEL = "qwen/qwen3.8-27b";
export const GROQ_FALLBACK_MODEL = "openai/gpt-oss-20b";

export type AiFridgeSummary = {
  name: string;
  daysLeft: number;
};

export type AiRecipeSummary = {
  title: string;
  meta: string;
  have: string[];
  buy: string[];
};

export type AiChatContext = {
  macros: Macro[];
  fridge: AiFridgeSummary[];
  recipes: AiRecipeSummary[];
};

export type AiChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AiSource = "groq-server" | "groq-browser" | "local-fallback";

export type AiChatResult = {
  reply: string;
  source: AiSource;
  model: string;
  elapsedMs: number;
  error?: string;
};

/** Builds a concise Russian system prompt containing the user's live macros, fridge, and dishes. */
export function buildFreshFlowSystemPrompt(context: AiChatContext): string {
  const macroLines = context.macros
    .map((m) => `- ${m.label}: ${m.eaten} / ${m.goal} ${m.unit}`)
    .join("\n");

  const fridgeLines =
    context.fridge.length > 0
      ? context.fridge
          .map((item) => {
            const tag =
              freshness(item.daysLeft) === "urgent"
                ? "срочно"
                : freshness(item.daysLeft) === "soon"
                  ? "скоро"
                  : "свежее";
            return `- ${item.name} (осталось ${daysLabel(item.daysLeft)}, статус: ${tag})`;
          })
          .join("\n")
      : "- Холодильник пока пуст";

  const recipeLines = context.recipes
    .map(
      (r) =>
        `- ${r.title} (${r.meta}; дома: ${r.have.join(", ")}${r.buy.length > 0 ? `; докупить: ${r.buy.join(", ")}` : "; всё есть дома"})`,
    )
    .join("\n");

  return [
    "Ты — быстрый ИИ-помощник сервиса FreshFlow (учёт КБЖУ по чекам и спасение продуктов по срокам годности).",
    "Отвечай по-русски, кратко, практично и дружелюбно (3–5 предложений или компактный список).",
    "Опирайся на реальные данные пользователя ниже и не придумывай несуществующие продукты в его холодильнике.",
    "",
    `Статус дня: ${dayStatus(context.macros)}.`,
    "КБЖУ на сегодня:",
    macroLines,
    "",
    "Продукты в холодильнике:",
    fridgeLines,
    "",
    "Доступные быстрые рецепты:",
    recipeLines,
  ].join("\n");
}

function pickDifferentRecipe(
  recipes: AiRecipeSummary[],
  previousReplies: string[],
): AiRecipeSummary | undefined {
  if (recipes.length === 0) return undefined;
  const unused = recipes.find((r) => !previousReplies.some((prev) => prev.includes(r.title)));
  return unused ?? recipes[previousReplies.length % recipes.length];
}

/** Smart context-aware offline/demo response that adapts to the question and avoids repeating itself. */
export function buildLocalFallbackReply(
  question: string,
  context: AiChatContext,
  history: AiChatMessage[] = [],
): string {
  const q = question.toLowerCase().trim();
  const previousReplies = history.filter((m) => m.role === "assistant").map((m) => m.content);

  const protein = context.macros.find((m) => m.key === "protein");
  const kcal = context.macros.find((m) => m.key === "kcal");
  const fat = context.macros.find((m) => m.key === "fat");
  const carbs = context.macros.find((m) => m.key === "carbs");

  const proteinLeft = protein ? remaining(protein.eaten, protein.goal) : 0;
  const kcalLeft = kcal ? remaining(kcal.eaten, kcal.goal) : 0;
  const fatLeft = fat ? remaining(fat.eaten, fat.goal) : 0;
  const carbsLeft = carbs ? remaining(carbs.eaten, carbs.goal) : 0;

  const expiring = context.fridge.filter((item) => freshness(item.daysLeft) !== "fresh");
  const nextRecipe = pickDifferentRecipe(context.recipes, previousReplies);

  if (
    q === "привет" ||
    q === "здравствуй" ||
    q === "здравствуйте" ||
    q.includes("кто ты") ||
    q.includes("что умеешь") ||
    q.includes("как дела")
  ) {
    return `Привет! Я слежу за вашим балансом (${dayStatus(context.macros).toLowerCase()}) и холодильником. Спросите, что докупить, чем заменить творог или какой рецепт выбрать сейчас — а для свободного диалога подключите ключ Groq API выше.`;
  }

  if (
    q.includes("порт") ||
    q.includes("сроч") ||
    q.includes("холодиль") ||
    q.includes("спас") ||
    q.includes("срок")
  ) {
    if (expiring.length > 0) {
      const list = expiring
        .slice(0, 4)
        .map((i) => `${i.name} (${daysLabel(i.daysLeft)})`)
        .join(", ");
      return `Быстрее всего нужно использовать: ${list}. Подойдёт тёплый салат с куриным филе и творогом (44 г белка, 430 ккал) — докупать ничего не нужно. Нажмите «Спасти» в холодильнике, чтобы сразу открыть этот рецепт.`;
    }
    return "Сейчас в холодильнике нет продуктов с критическим сроком годности — можно спокойно выбрать любой из 4 рецептов в подборке выше.";
  }

  if (q.includes("купит") || q.includes("магазин") || q.includes("список") || q.includes("докуп")) {
    const toBuy = Array.from(new Set(context.recipes.flatMap((r) => r.buy)));
    if (toBuy.length > 0) {
      return `Для блюд из сегодняшней подборки дома уже есть база, а в магазине можно докупить: ${toBuy.slice(0, 6).join(", ")}. Например, для «${nextRecipe?.title ?? "первого рецепта"}» не хватает только: ${nextRecipe?.buy.join(", ") || "ничего"}.`;
    }
    return "Все ингредиенты для выбранного блюда уже есть в вашем холодильнике — покупать ничего не нужно.";
  }

  if (q.includes("творог") || q.includes("замен") || q.includes("без ")) {
    const targetText = proteinLeft > 0 ? `чтобы добрать ${proteinLeft} г белка` : "под вашу цель";
    return `Если не хочется творог, его легко заменить ${targetText}: подойдут греческий йогурт 2% (около 20 г белка на 200 г), запечённый лосось с лимоном (46 г белка) или ролл с куриным филе и авокадо (38 г белка).`;
  }

  if (q.includes("завтрак") || q.includes("утро") || q.includes("перекус") || q.includes("обед")) {
    const suggestion = nextRecipe
      ? `подойдёт «${nextRecipe.title}» (${nextRecipe.meta})`
      : "подойдёт творог 5% с зеленью и огурцами";
    return `Под вашу цель (${protein?.goal ?? 140} г белка в день, осталось добрать ${proteinLeft} г) сейчас отлично ${suggestion}. Дома уже есть: ${nextRecipe?.have.join(", ") ?? "творог и овощи"}.`;
  }

  if (
    q.includes("рецепт") ||
    q.includes("блюд") ||
    q.includes("съесть") ||
    q.includes("меню") ||
    q.includes("приготов")
  ) {
    if (nextRecipe) {
      const buyNote =
        nextRecipe.buy.length > 0
          ? `нужно докупить: ${nextRecipe.buy.join(", ")}`
          : "все продукты уже дома";
      return `Предлагаю «${nextRecipe.title}» (${nextRecipe.meta}). У вас уже есть: ${nextRecipe.have.join(", ")}; ${buyNote}.`;
    }
  }

  if (
    q.includes("ужин") ||
    q.includes("калор") ||
    q.includes("бел") ||
    q.includes("жир") ||
    q.includes("углев") ||
    q.includes("цел") ||
    q.includes("остат") ||
    q.includes("кбжу")
  ) {
    const details = `Остаток на сегодня: ${proteinLeft} г белка, ${kcalLeft} ккал, ${fatLeft} г жиров, ${carbsLeft} г углеводов.`;
    if (proteinLeft === 0 && kcalLeft === 0) {
      return `${details} Дневная цель уже закрыта — на ужин лучше ограничиться лёгкими огурцами с зеленью.`;
    }
    const dinner = nextRecipe
      ? ` Под этот остаток хорошо подойдёт «${nextRecipe.title}» (${nextRecipe.meta}).`
      : "";
    return `${details}${dinner}`;
  }

  const variants = [
    `По запросу «${question.trim()}»: ${dayStatus(context.macros)}. ${nextRecipe ? `Из блюд сейчас ближе всего «${nextRecipe.title}» (${nextRecipe.meta}).` : ""} Для свободных ответов через LLM подключите ключ Groq API.`,
    `В холодильнике ${context.fridge.length} позиций, быстрее всех портится ${expiring[0]?.name ?? "ничего"} (${expiring[0] ? daysLabel(expiring[0].daysLeft) : "запас есть"}). Если нужен точный разбор вашего вопроса «${question.trim()}» от нейросети, вставьте ключ Groq выше.`,
    `Сейчас до цели по белку осталось ${proteinLeft} г (${kcalLeft} ккал). ${nextRecipe ? `Можете переключить карточку рецепта на «${nextRecipe.title}»` : "Можете выбрать блюдо в карточке выше"} или добавить Groq API-ключ для живого диалога.`,
  ];

  const unusedVariant = variants.find((v) => !previousReplies.includes(v));
  return unusedVariant ?? variants[previousReplies.length % variants.length]!;
}

/** Calls Groq OpenAI-compatible chat completions endpoint and measures latency. */
export async function callGroqChat({
  apiKey,
  messages,
  context,
  model = GROQ_FAST_MODEL,
}: {
  apiKey: string;
  messages: AiChatMessage[];
  context: AiChatContext;
  model?: string;
}): Promise<{ reply: string; model: string; elapsedMs: number }> {
  const startedAt = Date.now();
  const payloadMessages = [
    { role: "system" as const, content: buildFreshFlowSystemPrompt(context) },
    ...messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
  ];

  const requestModel = async (targetModel: string) => {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: targetModel,
        messages: payloadMessages,
        temperature: 0.4,
        max_tokens: 350,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const errJson = (await response.json()) as { error?: { message?: string } };
        if (errJson.error?.message) detail = errJson.error.message;
      } catch {
        // Ignore invalid error body
      }
      throw new Error(detail);
    }

    const data = (await response.json()) as {
      model?: string;
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      throw new Error("Groq вернул пустой ответ");
    }
    return {
      reply,
      model: data.model ?? targetModel,
      elapsedMs: Date.now() - startedAt,
    };
  };

  try {
    return await requestModel(model);
  } catch (error) {
    if (model !== GROQ_FALLBACK_MODEL && error instanceof Error && /model/i.test(error.message)) {
      return await requestModel(GROQ_FALLBACK_MODEL);
    }
    throw error;
  }
}
