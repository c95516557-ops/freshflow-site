import { Crown, Pencil, Target } from "lucide-react";

import { APP_NAME } from "./demo-data";
import { Logo } from "./Logo";

export function Header({
  proteinGoal,
  onEditGoal,
  onOpenPro,
}: {
  proteinGoal: number;
  onEditGoal: () => void;
  onOpenPro: () => void;
}) {
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Logo className="size-9 shrink-0 sm:size-11" />
        <span className="truncate font-display text-base font-semibold tracking-tight sm:text-xl">
          {APP_NAME}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onEditGoal}
          aria-label={`Цель: ${proteinGoal} г белка. Изменить цель`}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-2 text-xs font-semibold text-secondary-foreground shadow-soft transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-sm"
        >
          <Target className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>Цель: {proteinGoal} г белка</span>
          <Pencil className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onOpenPro}
          aria-label="Профиль и подписка Pro"
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lift transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Crown className="size-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
