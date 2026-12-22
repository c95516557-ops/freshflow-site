import { Check } from "lucide-react";
import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PLAN_PRICE,
  TRIAL_DAYS,
  formatRub,
  perMonth,
  yearSavingsPercent,
  type Access,
  type PlanId,
} from "@/lib/subscription";

import { APP_NAME } from "./demo-data";

function Plan({
  id,
  selected,
  onSelect,
  title,
  note,
  badge,
}: {
  id: PlanId;
  selected: boolean;
  onSelect: (id: PlanId) => void;
  title: string;
  note: string;
  badge?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(id)}
      className={`relative min-h-16 cursor-pointer rounded-2xl border-2 px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
        selected ? "border-primary bg-primary-soft" : "border-border bg-card"
      }`}
    >
      {badge && (
        <span className="absolute -top-2.5 right-3 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
          {badge}
        </span>
      )}
      <span className="block text-sm font-semibold text-muted-foreground">{title}</span>
      <span className="block font-display text-xl font-semibold">{formatRub(PLAN_PRICE[id])}</span>
      <span className="block text-xs text-muted-foreground">{note}</span>
    </button>
  );
}

export function ProDialog({
  open,
  onOpenChange,
  onSubscribe,
  reason,
  access,
  proteinLeft,
  proteinGoal,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubscribe: (plan: PlanId) => void;
  reason?: string | undefined;
  access: Access;
  proteinLeft: number;
  proteinGoal: number;
}) {
  const [plan, setPlan] = useState<PlanId>("year");

  const perks = [
    "КБЖУ из чеков без ручного ввода",
    "Рецепты из продуктов, которые скоро испортятся",
    proteinLeft > 0
      ? `Кнопка «Добрать ${proteinLeft} г белка» под вашу цель`
      : `Подбор блюд под вашу цель «${proteinGoal} г белка»`,
    "Напоминания о сроках годности",
    "Разбор состава без лимита",
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] overflow-y-auto rounded-3xl sm:max-w-md sm:rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">{APP_NAME} Pro</DialogTitle>
          <DialogDescription>
            {access === "trial"
              ? `Пробная неделя активна (${TRIAL_DAYS} дней) — лимиты на сканы сняты.`
              : (reason ?? `${TRIAL_DAYS} дней бесплатно, дальше — по выбранному тарифу.`)}
          </DialogDescription>
        </DialogHeader>

        <div role="radiogroup" aria-label="Тариф" className="grid grid-cols-2 gap-3 pt-2">
          <Plan
            id="year"
            selected={plan === "year"}
            onSelect={setPlan}
            title="Год"
            note={`${formatRub(perMonth("year"))} в месяц`}
            badge={`−${yearSavingsPercent()}%`}
          />
          <Plan
            id="month"
            selected={plan === "month"}
            onSelect={setPlan}
            title="Месяц"
            note="Отмена в любой момент"
          />
        </div>

        <ul className="grid gap-2.5 text-sm">
          {perks.map((p) => (
            <li key={p} className="flex gap-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => onSubscribe(plan)}
          className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-2xl bg-primary px-5 py-3.5 text-base font-extrabold text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {access === "trial" ? "Пробная неделя активна" : `Начать ${TRIAL_DAYS} дней бесплатно`}
        </button>
        <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
          После пробной недели спишется {formatRub(PLAN_PRICE[plan])}
          {plan === "year" ? " за год" : " в месяц"}. Отменить можно в любой момент до списания.
          Бесплатно доступны 1 скан товара и 1 тестовый чек. Это демо: оплата пока не подключена.
        </p>
      </DialogContent>
    </Dialog>
  );
}
