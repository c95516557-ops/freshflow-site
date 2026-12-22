import { Check, ChevronLeft, ChevronRight, MapPin, ShoppingBag, ShoppingCart } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { recipeHeadlineForGoal, type Macro } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

import type { Recipe } from "./demo-data";

type Props = {
  mode: "goal" | "rescue";
  goalRecipes: Recipe[];
  rescueRecipe: Recipe;
  activeIndex: number;
  macros: Macro[];
  onSelectIndex: (index: number) => void;
  onBuy: (recipe: Recipe) => void;
  onShowGoalRecipe: () => void;
};

const AUTO_SWITCH_MS = 5500;

export function RecipeCard({
  mode,
  goalRecipes,
  rescueRecipe,
  activeIndex,
  macros,
  onSelectIndex,
  onBuy,
  onShowGoalRecipe,
}: Props) {
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeIndex =
    goalRecipes.length > 0
      ? ((activeIndex % goalRecipes.length) + goalRecipes.length) % goalRecipes.length
      : 0;
  const activeGoalRecipe = goalRecipes[safeIndex] ?? rescueRecipe;
  const recipe = mode === "rescue" ? rescueRecipe : activeGoalRecipe;

  const headline = recipeHeadlineForGoal(macros, recipe.minutes, mode, rescueRecipe.headline);

  const step = (delta: number) => {
    if (goalRecipes.length <= 1) return;
    onSelectIndex((safeIndex + delta + goalRecipes.length) % goalRecipes.length);
  };

  useEffect(() => {
    if (mode !== "goal" || paused || goalRecipes.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      onSelectIndex((safeIndex + 1) % goalRecipes.length);
    }, AUTO_SWITCH_MS);
    return () => clearInterval(timer);
  }, [mode, paused, safeIndex, goalRecipes.length, onSelectIndex]);

  const slides = mode === "rescue" ? [rescueRecipe] : goalRecipes;
  const activeSlideId = recipe.id;

  return (
    <section
      id="recipe"
      aria-labelledby="recipe-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      className="scroll-mt-6 overflow-hidden rounded-3xl border border-border bg-card shadow-soft"
    >
      <div className="grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div
          className="relative aspect-[4/3] min-h-64 size-full overflow-hidden bg-muted md:aspect-auto md:h-full md:min-h-[24rem] md:max-h-[30rem]"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (mode !== "goal" || touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const delta = endX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(delta) > 40) step(delta < 0 ? 1 : -1);
          }}
        >
          {slides.map((item) => {
            const isActive = item.id === activeSlideId;
            return (
              <img
                key={item.id}
                src={item.image}
                alt={item.title}
                width={1254}
                height={1254}
                loading="eager"
                aria-hidden={!isActive}
                className={cn(
                  "absolute inset-0 size-full object-cover transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none",
                  isActive ? "scale-100 opacity-100" : "pointer-events-none scale-[1.03] opacity-0",
                )}
              />
            );
          })}

          {mode === "goal" && goalRecipes.length > 1 && (
            <>
              <span className="absolute top-3 left-3 rounded-full border border-border bg-card/85 px-2.5 py-1 text-xs font-bold tabular-nums text-foreground shadow-soft backdrop-blur-md">
                {safeIndex + 1} / {goalRecipes.length}
              </span>

              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Предыдущее блюдо"
                className="absolute top-1/2 left-3 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-card/85 text-foreground shadow-soft backdrop-blur-md transition-transform hover:scale-105 hover:bg-card focus-visible:outline-2 focus-visible:outline-ring"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Следующее блюдо"
                className="absolute top-1/2 right-3 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-card/85 text-foreground shadow-soft backdrop-blur-md transition-transform hover:scale-105 hover:bg-card focus-visible:outline-2 focus-visible:outline-ring"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>

              <div
                role="tablist"
                aria-label="Выбор блюда"
                className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-card/85 px-2.5 py-1.5 shadow-soft backdrop-blur-md"
              >
                {goalRecipes.map((item, idx) => {
                  const selected = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={item.title}
                      onClick={() => onSelectIndex(idx)}
                      className={cn(
                        "h-2 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-ring",
                        selected
                          ? "w-5 bg-primary"
                          : "w-2 bg-muted-foreground/40 hover:bg-primary/60",
                      )}
                    />
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div key={recipe.id} className="animate-in fade-in duration-300 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Что съесть сейчас
            </p>
            {mode === "goal" && goalRecipes.length > 1 && (
              <span className="text-xs font-medium text-muted-foreground">
                Подборка · {goalRecipes.length} блюда
              </span>
            )}
          </div>
          <h2
            id="recipe-title"
            className="mt-2 font-display text-xl font-semibold leading-tight sm:text-2xl"
          >
            {headline}
          </h2>
          <p className="mt-3 text-lg font-bold">{recipe.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{recipe.meta}</p>

          <div className="mt-5 grid gap-3">
            <div className="flex gap-3 rounded-2xl bg-primary-soft px-4 py-3">
              <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-4" aria-hidden="true" />
              </span>
              <p className="text-sm">
                <span className="font-bold text-accent-foreground">Уже есть дома: </span>
                {recipe.have.join(", ")}
              </p>
            </div>
            {recipe.buy.length > 0 ? (
              <div className="flex gap-3 rounded-2xl bg-warning-soft px-4 py-3">
                <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-warning text-primary-foreground">
                  <ShoppingBag className="size-3.5" aria-hidden="true" />
                </span>
                <p className="text-sm">
                  <span className="font-bold text-warning-foreground">Нужно докупить: </span>
                  {recipe.buy.join(", ")}
                </p>
              </div>
            ) : (
              <p className="text-sm font-semibold text-accent-foreground">
                Докупать ничего не нужно — всё уже в холодильнике.
              </p>
            )}
          </div>

          {recipe.price ? (
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onBuy(recipe)}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-4 text-base font-extrabold text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-auto"
              >
                <ShoppingCart className="size-5 shrink-0" aria-hidden="true" />
                Заказать у партнёра — {recipe.price}
              </button>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                Примерная цена набора · наличие проверяет доставка · реклама
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={onShowGoalRecipe}
              className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-2xl border border-border bg-secondary px-5 py-3 text-sm font-bold text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              Вернуть рецепт под цель
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
