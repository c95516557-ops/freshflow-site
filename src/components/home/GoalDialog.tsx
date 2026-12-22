import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { extractGoals, type Macro, type MacroGoals } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

import { defaultGoals, goalPresets } from "./demo-data";

type DraftGoals = Record<Macro["key"], string>;

function toDraft(goals: MacroGoals): DraftGoals {
  return {
    kcal: String(goals.kcal),
    protein: String(goals.protein),
    fat: String(goals.fat),
    carbs: String(goals.carbs),
  };
}

function sameGoals(a: MacroGoals, b: MacroGoals): boolean {
  return a.kcal === b.kcal && a.protein === b.protein && a.fat === b.fat && a.carbs === b.carbs;
}

export function GoalDialog({
  open,
  onOpenChange,
  macros,
  onUpdateGoals,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  macros: Macro[];
  onUpdateGoals: (patch: Partial<MacroGoals>) => void;
}) {
  const currentGoals = extractGoals(macros);
  const [draft, setDraft] = useState<DraftGoals>(() => toDraft(currentGoals));

  useEffect(() => {
    if (open) {
      setDraft(toDraft(extractGoals(macros)));
    }
    // Sync input drafts whenever the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const applyPreset = (goals: MacroGoals) => {
    setDraft(toDraft(goals));
    onUpdateGoals(goals);
  };

  const handleFieldChange = (key: Macro["key"], value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    const trimmed = value.trim();
    if (!trimmed) return;
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed) && parsed > 0) {
      onUpdateGoals({ [key]: Math.round(parsed) });
    }
  };

  const handleFieldBlur = (key: Macro["key"]) => {
    const trimmed = draft[key].trim();
    const parsed = Number(trimmed);
    if (!trimmed || !Number.isFinite(parsed) || parsed <= 0) {
      setDraft((prev) => ({ ...prev, [key]: String(currentGoals[key]) }));
    } else {
      setDraft((prev) => ({ ...prev, [key]: String(Math.round(parsed)) }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] overflow-y-auto rounded-3xl sm:max-w-md sm:rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">Цель на день</DialogTitle>
          <DialogDescription>
            Изменения сразу обновляют дневной баланс, сканер товаров и подбор блюд.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2 pt-1">
          <span className="text-xs font-semibold text-muted-foreground">Быстрые профили</span>
          <div className="flex flex-wrap gap-2">
            {goalPresets.map((preset) => {
              const active = sameGoals(currentGoals, preset.goals);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.goals)}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-secondary text-secondary-foreground hover:bg-accent",
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          {macros.map((macro) => (
            <label
              key={macro.key}
              className="flex flex-col gap-1.5 rounded-2xl border border-border bg-secondary/50 p-3"
            >
              <span className="text-xs font-bold text-foreground">
                {macro.label}, {macro.unit}
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={draft[macro.key]}
                onChange={(e) => handleFieldChange(macro.key, e.target.value)}
                onBlur={() => handleFieldBlur(macro.key)}
                className="w-full rounded-xl border border-input bg-card px-3 py-2 text-base font-bold tabular-nums text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              />
              <span className="text-[11px] text-muted-foreground">
                съедено: {macro.eaten} {macro.unit}
              </span>
            </label>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => applyPreset(defaultGoals)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-border bg-secondary px-3.5 py-2.5 text-xs font-bold text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Сбросить
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex cursor-pointer items-center justify-center rounded-2xl bg-primary px-5 py-2.5 text-sm font-extrabold text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Готово
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
