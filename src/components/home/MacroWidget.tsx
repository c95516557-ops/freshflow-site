import { Pencil, Sparkles } from "lucide-react";

import { dayStatus, progressPercent, type Macro } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

const barColor: Record<Macro["key"], string> = {
  kcal: "bg-primary",
  protein: "bg-chart-2",
  fat: "bg-caution",
  carbs: "bg-warning",
};

export function MacroWidget({ macros, onEditGoal }: { macros: Macro[]; onEditGoal: () => void }) {
  return (
    <section
      aria-labelledby="macros-title"
      className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="macros-title" className="font-display text-base font-semibold sm:text-lg">
          КБЖУ на сегодня
        </h2>
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-muted-foreground">считается из чеков</span>
          <button
            type="button"
            onClick={onEditGoal}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-bold text-accent-foreground transition-colors hover:bg-leaf focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Pencil className="size-3" aria-hidden="true" />
            Цель
          </button>
        </div>
      </div>

      <ul className="mt-5 grid gap-4">
        {macros.map((m) => {
          const percent = progressPercent(m.eaten, m.goal);
          return (
            <li key={m.key}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold">{m.label}</span>
                <span className="tabular-nums text-muted-foreground">
                  <span className="font-bold text-foreground">{m.eaten}</span> / {m.goal} {m.unit}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={m.label}
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-2 h-3 overflow-hidden rounded-full bg-secondary"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-700",
                    barColor[m.key],
                  )}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 flex items-start gap-2 rounded-2xl bg-primary-soft px-4 py-3 text-sm font-semibold text-accent-foreground">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        {dayStatus(macros)}
      </p>
    </section>
  );
}
