import { ChefHat, Crown, Home, Plus, Refrigerator } from "lucide-react";
import type { ReactNode } from "react";

import { TRIAL_DAYS } from "@/lib/subscription";

type Props = { onGo: (id: string) => void; onScan: () => void; onOpenPro: () => void };

function Item({ label, icon, onClick, hint }: { label: string; icon: ReactNode; onClick: () => void; hint?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-w-0 cursor-pointer flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
    >
      {icon}
      <span className="truncate">{label}</span>
      {hint && <span className="truncate text-[9px] font-medium opacity-80">{hint}</span>}
    </button>
  );
}

export function BottomNav({ onGo, onScan, onOpenPro }: Props) {
  return (
    <nav
      aria-label="Основное меню"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center gap-1 rounded-[1.75rem] border border-border bg-card/90 px-2 py-2 shadow-lift backdrop-blur-md">
        <Item label="Главная" icon={<Home className="size-5" aria-hidden="true" />} onClick={() => onGo("top")} />
        <Item
          label="Холодильник"
          icon={<Refrigerator className="size-5" aria-hidden="true" />}
          onClick={() => onGo("fridge")}
        />
        <button
          type="button"
          onClick={onScan}
          aria-label="Скан"
          className="mx-auto -mt-7 inline-flex size-14 cursor-pointer flex-col items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lift ring-4 ring-background transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Plus className="size-6" aria-hidden="true" />
          <span className="text-[9px] font-bold leading-none">Скан</span>
        </button>
        <Item label="Рецепты" icon={<ChefHat className="size-5" aria-hidden="true" />} onClick={() => onGo("recipe")} />
        <Item
          label="Pro"
          hint={`${TRIAL_DAYS} дней бесплатно`}
          icon={<Crown className="size-5" aria-hidden="true" />}
          onClick={onOpenPro}
        />
      </div>
    </nav>
  );
}
