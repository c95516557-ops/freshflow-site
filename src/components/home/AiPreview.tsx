import {
  Bot,
  Check,
  KeyRound,
  Loader2,
  RotateCcw,
  SendHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { askGroqServer, getAiServerStatus } from "@/lib/ai.functions";
import {
  buildLocalFallbackReply,
  callGroqChat,
  type AiChatContext,
  type AiChatMessage,
  type AiSource,
} from "@/lib/ai-helpers";
import { remaining, type Macro } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

import type { FridgeItem, Recipe } from "./demo-data";

const STORAGE_KEY = "freshflow_groq_api_key";

type UiMessage = AiChatMessage & {
  id: string;
  meta?: string;
  source?: AiSource;
};

function formatSeconds(ms: number): string {
  return `${Math.max(0.1, ms / 1000).toFixed(1)} с`;
}

export function AiPreview({
  macros,
  fridge,
  recipes,
}: {
  macros: Macro[];
  fridge: FridgeItem[];
  recipes: Recipe[];
}) {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasServerKey, setHasServerKey] = useState(false);
  const [browserKey, setBrowserKey] = useState("");
  const [keyDraft, setKeyDraft] = useState("");
  const [showKeyForm, setShowKeyForm] = useState(false);
  const [lastMeta, setLastMeta] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const isStaticSite = import.meta.env["VITE_STATIC_SITE"] === "true";

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) ?? "";
      if (saved) {
        setBrowserKey(saved);
        setKeyDraft(saved);
      }
    } catch {
      // Ignore storage access errors
    }

    if (!isStaticSite) {
      getAiServerStatus()
        .then((res) => setHasServerKey(res.hasServerKey))
        .catch(() => setHasServerKey(false));
    }
  }, [isStaticSite]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const protein = macros.find((m) => m.key === "protein");
  const proteinGoal = protein?.goal ?? 140;
  const proteinLeft = protein ? remaining(protein.eaten, protein.goal) : 0;

  const quickQuestions = useMemo(
    () => [
      "Что приготовить из того, что портится?",
      proteinLeft > 0
        ? `Чем заменить творог на ${proteinLeft} г белка?`
        : `Подбери лёгкий перекус под цель ${proteinGoal} г белка`,
      "Разбери мой остаток калорий на ужин",
    ],
    [proteinLeft, proteinGoal],
  );

  const context: AiChatContext = useMemo(
    () => ({
      macros,
      fridge: fridge.map((item) => ({ name: item.name, daysLeft: item.daysLeft })),
      recipes: recipes.map((r) => ({
        title: r.title,
        meta: r.meta,
        have: r.have,
        buy: r.buy,
      })),
    }),
    [macros, fridge, recipes],
  );

  const effectiveBrowserKey = (browserKey || keyDraft).trim();
  const groqReady = Boolean(effectiveBrowserKey) || hasServerKey;

  const persistKey = (value: string, notify: boolean) => {
    const cleaned = value.trim();
    setBrowserKey(cleaned);
    setKeyDraft(cleaned);
    try {
      if (cleaned) window.localStorage.setItem(STORAGE_KEY, cleaned);
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    if (notify) {
      if (cleaned) {
        toast.success("Ключ Groq сохранён в браузере", {
          description: "Теперь ответы приходят через Groq API.",
        });
      } else {
        toast("Ключ удалён");
      }
    }
  };

  const sendQuestion = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const priorHistory: AiChatMessage[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const userMsg: UiMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    const apiHistory: AiChatMessage[] = [...priorHistory, { role: "user", content: text }];

    try {
      if (effectiveBrowserKey) {
        if (!browserKey.trim()) persistKey(effectiveBrowserKey, false);
        try {
          const res = await callGroqChat({
            apiKey: effectiveBrowserKey,
            messages: apiHistory,
            context,
          });
          const badge = `Groq · ${formatSeconds(res.elapsedMs)}`;
          setLastMeta(badge);
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: "assistant",
              content: res.reply,
              source: "groq-browser",
              meta: `${badge} · ${res.model}`,
            },
          ]);
          return;
        } catch (err) {
          const msg = err instanceof Error ? err.message : "ошибка Groq API";
          toast.error("Groq API не ответил", {
            description: `${msg}. Показан локальный ответ.`,
          });
          const fallback = buildLocalFallbackReply(text, context, priorHistory);
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: "assistant",
              content: fallback,
              source: "local-fallback",
              meta: `Локальный ответ (${msg})`,
            },
          ]);
          return;
        }
      }

      if (!isStaticSite) {
        try {
          const res = await askGroqServer({ data: { messages: apiHistory, context } });
          if (res.error) {
            toast.error("Groq API на сервере не ответил", {
              description: `${res.error}. Показан локальный ответ.`,
            });
          }
          const badge =
            res.source === "groq-server"
              ? `Groq · ${formatSeconds(res.elapsedMs)}`
              : "Демо-режим (без ключа)";
          setLastMeta(badge);
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: "assistant",
              content: res.reply,
              source: res.source,
              meta:
                res.source === "groq-server"
                  ? `${badge} · ${res.model}`
                  : "Локальный демо-ответ · нажмите «Ключ Groq», чтобы подключить нейросеть",
            },
          ]);
          return;
        } catch {
          // Static / offline fallback below
        }
      }

      const fallback = buildLocalFallbackReply(text, context, priorHistory);
      setLastMeta("Демо-режим (без ключа)");
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: fallback,
          source: "local-fallback",
          meta: "Локальный демо-ответ · нажмите «Ключ Groq», чтобы подключить нейросеть",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const saveKey = (e: FormEvent) => {
    e.preventDefault();
    persistKey(keyDraft, true);
    setShowKeyForm(false);
  };

  return (
    <section
      id="ai-assistant"
      aria-labelledby="ai-title"
      className="scroll-mt-6 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Bot className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="ai-title" className="font-display text-base font-semibold sm:text-lg">
              ИИ-помощник
            </h2>
            <p className="text-xs text-muted-foreground">
              Быстрые советы по вашим чекам, КБЖУ и срокам годности
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
              groqReady
                ? "bg-primary-soft text-accent-foreground"
                : "bg-secondary text-secondary-foreground",
            )}
          >
            <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
            {lastMeta ?? (groqReady ? "Groq API · готов" : "Демо-режим · без ключа")}
          </span>

          <button
            type="button"
            onClick={() => setShowKeyForm((prev) => !prev)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              groqReady
                ? "border-border bg-secondary text-secondary-foreground hover:bg-accent"
                : "border-primary bg-primary-soft text-accent-foreground hover:bg-leaf",
            )}
          >
            <KeyRound className="size-3.5 text-primary" aria-hidden="true" />
            {browserKey ? "Ключ задан" : "Ключ Groq"}
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setLastMeta(null);
              }}
              aria-label="Очистить чат"
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-border bg-secondary text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {showKeyForm && (
        <form
          onSubmit={saveKey}
          className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-secondary/60 p-3"
        >
          <input
            type="password"
            value={keyDraft}
            onChange={(e) => {
              const val = e.target.value;
              setKeyDraft(val);
              if (val.trim().startsWith("gsk_") && val.trim().length >= 30) {
                persistKey(val, false);
              }
            }}
            placeholder="Вставьте ключ Groq (gsk_…) — хранится только в браузере"
            aria-label="Ключ Groq API"
            className="min-w-48 flex-1 rounded-xl border border-input bg-card px-3 py-2 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          />
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Check className="size-3.5" aria-hidden="true" />
            Сохранить
          </button>
          <button
            type="button"
            onClick={() => setShowKeyForm(false)}
            aria-label="Закрыть настройку ключа"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:bg-accent"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </form>
      )}

      <div className="mt-4 rounded-2xl border border-border bg-secondary/45 p-4">
        <div ref={listRef} className="grid max-h-72 gap-2.5 overflow-y-auto pr-1">
          <div className="rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground shadow-soft">
            Спросите, что приготовить из продуктов на грани срока годности, чем заменить ингредиент
            или как закрыть остаток белка на сегодня.{" "}
            {!groqReady &&
              "Сейчас включён локальный демо-режим; чтобы отвечала нейросеть Groq, нажмите «Ключ Groq» сверху и вставьте gsk_… или добавьте GROQ_API_KEY в .env.local."}
          </div>

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex flex-col gap-1",
                msg.role === "user" ? "items-end" : "items-start",
              )}
            >
              <div
                className={cn(
                  "max-w-[90%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  msg.role === "user"
                    ? "bg-primary font-medium text-primary-foreground"
                    : "border border-border bg-card text-foreground shadow-soft",
                )}
              >
                {msg.content}
              </div>
              {msg.meta && (
                <span className="px-1 text-[11px] text-muted-foreground">{msg.meta}</span>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 self-start rounded-2xl border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground shadow-soft">
              <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
              ИИ отвечает…
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {quickQuestions.map((question) => (
            <button
              key={question}
              type="button"
              disabled={loading}
              onClick={() => void sendQuestion(question)}
              className="cursor-pointer rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs font-semibold text-secondary-foreground transition-colors hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
            >
              {question}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            aria-label="Вопрос ИИ-помощнику"
            placeholder="Например: что съесть на ужин на 40 г белка?"
            className="min-w-0 flex-1 rounded-2xl border border-input bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-70"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Отправить сообщение ИИ"
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lift transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
          >
            <SendHorizontal className="size-5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
  );
}
