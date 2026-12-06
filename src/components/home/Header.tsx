import { Crown, Target } from "lucide-react";

import { APP_NAME, GOAL_LABEL } from "./demo-data";
import { Logo } from "./Logo";

export function Header({ onOpenPro }: { onOpenPro: () => void }) {
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Logo className="size-9 shrink-0 sm:size-11" />
        <span className="truncate font-display text-base font-semibold tracking-tight sm:text-xl">
          {APP_NAME}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-2 text-xs font-semibold text-secondary-foreground shadow-soft sm:text-sm">
          <Target className="size-4 shrink-0 text-primary" aria-hidden="true" />
          {GOAL_LABEL}
        </span>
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
