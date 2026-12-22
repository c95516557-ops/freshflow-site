import { CheckCircle2, XCircle } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { daysLabel } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

import type { FridgeItem, Verdict } from "./demo-data";

export type ScanState =
  | { mode: "product"; phase: "scanning" }
  | { mode: "product"; phase: "result"; verdict: Verdict }
  | { mode: "receipt"; phase: "scanning" }
  | { mode: "receipt"; phase: "result"; added: FridgeItem[] };

export function ScanDialog({
  state,
  proteinGoal,
  onClose,
}: {
  state: ScanState | null;
  proteinGoal: number;
  onClose: () => void;
}) {
  return (
    <Dialog open={state !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-3xl sm:max-w-md sm:rounded-3xl">
        {state?.phase === "scanning" && (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-lg">
                {state.mode === "product" ? "Сканируем товар" : "Сканируем чек"}
              </DialogTitle>
              <DialogDescription>
                {state.mode === "product"
                  ? "Наведите камеру на штрихкод или код Честного ЗНАКа."
                  : "Наведите камеру на QR-код чека."}
              </DialogDescription>
            </DialogHeader>
            <div className="relative mx-auto h-44 w-full overflow-hidden rounded-2xl border-2 border-dashed border-primary bg-primary-soft">
              <div className="scan-line absolute inset-x-4 top-4 h-1 rounded-full bg-primary shadow-lift" />
            </div>
            <p role="status" className="text-center text-sm font-medium text-muted-foreground">
              Распознаём…
            </p>
          </>
        )}

        {state?.mode === "product" && state.phase === "result" && (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-lg">Разбор состава</DialogTitle>
              <DialogDescription>{state.verdict.product}</DialogDescription>
            </DialogHeader>
            <div
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-base font-extrabold",
                state.verdict.fits
                  ? "bg-primary-soft text-accent-foreground"
                  : "bg-danger-soft text-destructive",
              )}
            >
              {state.verdict.fits ? (
                <CheckCircle2 className="size-6 shrink-0 text-primary" aria-hidden="true" />
              ) : (
                <XCircle className="size-6 shrink-0" aria-hidden="true" />
              )}
              {state.verdict.fits ? "Подходит под вашу цель" : "Не подходит под вашу цель"}
            </div>
            <ul className="grid gap-2 text-sm">
              {state.verdict.reasons.map((r) => (
                <li key={r} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  {r}
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">
              Оценка личная — под цель «{proteinGoal} г белка». Публичного рейтинга нет.
            </p>
          </>
        )}

        {state?.mode === "receipt" && state.phase === "result" && (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-lg">Чек распознан</DialogTitle>
              <DialogDescription>
                {state.added.length > 0
                  ? "Продукты добавлены в холодильник."
                  : "Продукты из этого чека уже в холодильнике."}
              </DialogDescription>
            </DialogHeader>
            {state.added.length > 0 && (
              <ul className="grid gap-2 text-sm">
                {state.added.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-secondary px-4 py-2.5"
                  >
                    <span className="font-semibold">{item.name}</span>
                    <span className="text-muted-foreground">{daysLabel(item.daysLeft)}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
