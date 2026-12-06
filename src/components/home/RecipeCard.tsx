import { Check, MapPin, ShoppingBag, ShoppingCart } from "lucide-react";

import saladPhoto from "@/assets/turkey-salad.jpg";

import type { Recipe } from "./demo-data";

type Props = { recipe: Recipe; onBuy: () => void; onShowGoalRecipe: () => void };

export function RecipeCard({ recipe, onBuy, onShowGoalRecipe }: Props) {
  return (
    <section
      id="recipe"
      aria-labelledby="recipe-title"
      className="scroll-mt-6 overflow-hidden rounded-3xl border border-border bg-card shadow-soft"
    >
      <div className="grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <img
          src={saladPhoto}
          alt={recipe.title}
          width={1254}
          height={1254}
          loading="lazy"
          className="aspect-[4/3] size-full object-cover md:aspect-auto md:h-full md:max-h-[30rem]"
        />
        <div className="p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Что съесть сейчас</p>
          <h2
            id="recipe-title"
            className="mt-2 font-display text-xl font-semibold leading-tight sm:text-2xl"
          >
            {recipe.headline}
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
                onClick={onBuy}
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
