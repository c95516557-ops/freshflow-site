import { createServerFn } from "@tanstack/react-start";

import {
  GROQ_FAST_MODEL,
  buildLocalFallbackReply,
  callGroqChat,
  type AiChatContext,
  type AiChatMessage,
  type AiChatResult,
} from "./ai-helpers";

type AskGroqInput = {
  messages: AiChatMessage[];
  context: AiChatContext;
};

async function readServerGroqKey(): Promise<{ apiKey: string; model: string }> {
  let apiKey = process.env["GROQ_API_KEY"]?.trim() ?? "";
  let model = process.env["GROQ_MODEL"]?.trim() || GROQ_FAST_MODEL;

  if (!apiKey) {
    try {
      const [{ readFile }, { resolve }] = await Promise.all([
        import("node:fs/promises"),
        import("node:path"),
      ]);
      for (const fileName of [".env.local", ".env"]) {
        try {
          const raw = await readFile(resolve(process.cwd(), fileName), "utf8");
          for (const line of raw.split(/\r?\n/)) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("#")) continue;
            const eq = trimmed.indexOf("=");
            if (eq === -1) continue;
            const key = trimmed.slice(0, eq).trim();
            const val = trimmed
              .slice(eq + 1)
              .trim()
              .replace(/^["']|["']$/g, "");
            if (key === "GROQ_API_KEY" && val && !apiKey) apiKey = val;
            if (key === "GROQ_MODEL" && val) model = val;
          }
          if (apiKey) break;
        } catch {
          // File does not exist; try next env file
        }
      }
    } catch {
      // Non-Node runtime fallback
    }
  }

  return { apiKey, model };
}

export const getAiServerStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { apiKey, model } = await readServerGroqKey();
  return {
    hasServerKey: Boolean(apiKey),
    model,
  };
});

export const askGroqServer = createServerFn({ method: "POST" })
  .validator((input: AskGroqInput) => input)
  .handler(async ({ data }): Promise<AiChatResult> => {
    const { apiKey, model } = await readServerGroqKey();
    const lastQuestion = [...data.messages].reverse().find((m) => m.role === "user")?.content ?? "";

    if (!apiKey) {
      return {
        reply: buildLocalFallbackReply(lastQuestion, data.context, data.messages.slice(0, -1)),
        source: "local-fallback",
        model: "local-demo",
        elapsedMs: 1,
      };
    }

    try {
      const result = await callGroqChat({
        apiKey,
        messages: data.messages,
        context: data.context,
        model,
      });
      return {
        reply: result.reply,
        source: "groq-server",
        model: result.model,
        elapsedMs: result.elapsedMs,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Ошибка запроса к Groq API";
      return {
        reply: buildLocalFallbackReply(lastQuestion, data.context, data.messages.slice(0, -1)),
        source: "local-fallback",
        model: "local-demo",
        elapsedMs: 1,
        error: message,
      };
    }
  });
