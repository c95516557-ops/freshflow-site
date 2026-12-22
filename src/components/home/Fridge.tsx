import { ChefHat, ThumbsDown, ThumbsUp } from "lucide-react";

import { daysLabel, freshness, type Freshness } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

import type { FridgeItem } from "./demo-data";

export type Reaction = "like" | "dislike";

const tone: Record<Freshness, { dot: string; badge: string; label: string }> = {
  urgent: { dot: "bg-destructive", badge: "bg-danger-soft text-destructive", label: "Срочно" },
  soon: { dot: "bg-caution", badge: "bg-caution-soft text-warning-foreground", label: "Скоро" },
  fresh: { dot: "bg-primary", badge: "bg-primary-soft text-accent-foreground", label: "Свежее" },
};

type Props = {
  items: FridgeItem[];
  reactions: Record<string, Reaction>;
  onReact: (id: string, reaction: Reaction) => void;
  onRescueRecipe: () => void;
};

export function Fridge({ items, reactions, onReact, onRescueRecipe }: Props) {
  return (
    <section id="fridge" aria-labelledby="fridge-title" className="min-w-0 scroll-mt-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="fridge-title" className="font-display text-base font-semibold sm:text-lg">
          Мой холодильник
        </h2>
        <span className="text-xs font-medium text-muted-foreground">
          {items.length} продуктов · из чеков
        </span>
      </div>

      <ul className="no-scrollbar -mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6">
        {items.map((item) => {
          const state = freshness(item.daysLeft);
          const t = tone[state];
          const reaction = reactions[item.id];
          return (
            <li
              key={item.id}
              className="flex w-60 shrink-0 snap-start flex-col rounded-3xl border border-border bg-card p-4 shadow-soft"
            >
              <span
                className={cn(
                  "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold",
                  t.badge,
                )}
              >
                <span className={cn("size-2 rounded-full", t.dot)} />
                {t.label}
              </span>
              <p className="mt-3 text-base font-bold leading-tight">{item.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                осталось {daysLabel(item.daysLeft)}
              </p>

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Понравилось: ${item.name}`}
                  aria-pressed={reaction === "like"}
                  onClick={() => onReact(item.id, "like")}
                  className={cn(
                    "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-border transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    reaction === "like"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-accent",
                  )}
                >
                  <ThumbsUp className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Не понравилось: ${item.name}`}
                  aria-pressed={reaction === "dislike"}
                  onClick={() => onReact(item.id, "dislike")}
                  className={cn(
                    "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-border transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    reaction === "dislike"
                      ? "border-warning bg-warning text-primary-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-accent",
                  )}
                >
                  <ThumbsDown className="size-4" aria-hidden="true" />
                </button>
                <span className="text-[11px] leading-tight text-muted-foreground">
                  видно только вам
                </span>
              </div>

              {state !== "fresh" && (
                <button
                  type="button"
                  onClick={onRescueRecipe}
                  aria-label={`Спасти: ${item.name} — рецепт из продуктов, которые скоро испортятся`}
                  className="mt-3 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-primary-soft px-3 py-2.5 text-xs font-bold text-accent-foreground transition-colors hover:bg-leaf focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <ChefHat className="size-4 shrink-0" aria-hidden="true" />
                  Спасти
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
