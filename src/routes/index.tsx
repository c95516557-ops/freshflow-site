import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AiPreview } from "@/components/home/AiPreview";
import { BottomNav } from "@/components/home/BottomNav";
import {
  demoReceipt,
  goalRecipes,
  initialFridge,
  productSamples,
  rescueRecipe,
  todayMacros,
  type FridgeItem,
} from "@/components/home/demo-data";
import { Fridge, type Reaction } from "@/components/home/Fridge";
import { GoalDialog } from "@/components/home/GoalDialog";
import { Header } from "@/components/home/Header";
import { MacroWidget } from "@/components/home/MacroWidget";
import { ProDialog } from "@/components/home/ProDialog";
import { RecipeCard } from "@/components/home/RecipeCard";
import { ScanDialog, type ScanState } from "@/components/home/ScanDialog";
import { Scanner } from "@/components/home/Scanner";
import {
  applyMacroGoals,
  evaluateVerdictForGoal,
  remaining,
  type Macro,
  type MacroGoals,
} from "@/lib/nutrition";
import { TRIAL_DAYS, canScan, type Access, type PlanId, type ScanKind } from "@/lib/subscription";

const title = "FreshFlow — сканер чеков и КБЖУ без ручного ввода";
const description =
  "Сканируйте чеки и товары: КБЖУ считается само, холодильник следит за сроками, а рецепт подбирается под вашу цель.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SCAN_MS = 1600;

function goTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Index() {
  const [macros, setMacros] = useState<Macro[]>(todayMacros);
  const [fridge, setFridge] = useState<FridgeItem[]>(initialFridge);
  const [reactions, setReactions] = useState<Record<string, Reaction>>({});
  const [recipeMode, setRecipeMode] = useState<"goal" | "rescue">("goal");
  const [recipeIndex, setRecipeIndex] = useState(0);
  const [scan, setScan] = useState<ScanState | null>(null);
  const [scanCount, setScanCount] = useState(0);
  const [goalOpen, setGoalOpen] = useState(false);
  const [proOpen, setProOpen] = useState(false);
  const [paywallReason, setPaywallReason] = useState<string | undefined>();
  const [access, setAccess] = useState<Access>("free");
  const [used, setUsed] = useState<Record<ScanKind, number>>({ product: 0, receipt: 0 });

  const proteinMacro = macros.find((m) => m.key === "protein");
  const proteinGoal = proteinMacro?.goal ?? 140;
  const proteinLeft = proteinMacro ? remaining(proteinMacro.eaten, proteinMacro.goal) : 0;

  const updateGoals = (patch: Partial<MacroGoals>) => {
    setMacros((prev) => applyMacroGoals(prev, patch));
  };

  const openPro = (reason?: string) => {
    setPaywallReason(reason);
    setProOpen(true);
  };

  // Free users have a small allowance; after it the paywall opens instead of the scan.
  const tryScan = (kind: ScanKind, start: () => void) => {
    if (!canScan(access, kind, used[kind])) {
      openPro(
        kind === "product"
          ? "Бесплатный скан товара использован. Пробная неделя открывает безлимит."
          : "Бесплатный тестовый чек использован. Пробная неделя открывает безлимит.",
      );
      return;
    }
    setUsed({ ...used, [kind]: used[kind] + 1 });
    start();
  };

  // Returns the products that were not in the fridge yet and adds them.
  const addReceipt = (): FridgeItem[] => {
    const added = demoReceipt.filter((p) => !fridge.some((f) => f.id === p.id));
    if (added.length > 0) {
      setFridge([...fridge, ...added].sort((a, b) => a.daysLeft - b.daysLeft));
    }
    return added;
  };

  const scanning = scan?.phase === "scanning" ? scan.mode : null;
  useEffect(() => {
    if (!scanning) return;
    const timer = setTimeout(() => {
      if (scanning === "product") {
        const sample = productSamples[scanCount % productSamples.length];
        if (sample) {
          setScan({
            mode: "product",
            phase: "result",
            verdict: evaluateVerdictForGoal(sample, macros),
          });
        }
        setScanCount(scanCount + 1);
      } else {
        setScan({ mode: "receipt", phase: "result", added: addReceipt() });
      }
    }, SCAN_MS);
    return () => clearTimeout(timer);
    // The timer belongs to one scan; it restarts only when a new scan begins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanning]);

  const loadDemoReceipt = () => tryScan("receipt", showDemoReceipt);

  const showDemoReceipt = () => {
    const added = addReceipt();
    if (added.length > 0) {
      toast.success("Тестовый чек загружен", {
        description: `В холодильник добавлено: ${added.map((a) => a.name).join(", ")}`,
      });
      goTo("fridge");
    } else {
      toast("Тестовый чек уже загружен", { description: "Продукты из него в холодильнике." });
    }
  };

  const react = (id: string, reaction: Reaction) => {
    setReactions((prev) => {
      const next = { ...prev };
      if (next[id] === reaction) delete next[id];
      else next[id] = reaction;
      return next;
    });
  };

  return (
    <div
      id="top"
      className="mx-auto max-w-5xl px-4 pb-[calc(8rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 sm:pt-8"
    >
      <Header
        proteinGoal={proteinGoal}
        onEditGoal={() => setGoalOpen(true)}
        onOpenPro={() => openPro()}
      />

      <main className="mt-8 grid grid-cols-1 gap-5 sm:gap-6">
        <div>
          <h1 className="max-w-2xl font-display text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Питание по чекам — <span className="text-primary">без ручного ввода</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            Отсканируйте чек — и мы посчитаем КБЖУ, проследим за сроками и подскажем, что съесть.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-2">
          <MacroWidget macros={macros} onEditGoal={() => setGoalOpen(true)} />
          <Scanner
            onScanProduct={() =>
              tryScan("product", () => setScan({ mode: "product", phase: "scanning" }))
            }
            onScanReceipt={() =>
              tryScan("receipt", () => setScan({ mode: "receipt", phase: "scanning" }))
            }
            onDemoReceipt={loadDemoReceipt}
          />
        </div>

        <RecipeCard
          mode={recipeMode}
          goalRecipes={goalRecipes}
          rescueRecipe={rescueRecipe}
          activeIndex={recipeIndex}
          macros={macros}
          onSelectIndex={setRecipeIndex}
          onBuy={(recipe) =>
            toast.success(`Откроем приложение партнёра: ${recipe.title}`, {
              description: "Это демо: переход и заказ не выполняются. Наличие проверяет доставка.",
            })
          }
          onShowGoalRecipe={() => setRecipeMode("goal")}
        />

        <Fridge
          items={fridge}
          reactions={reactions}
          onReact={react}
          onRescueRecipe={() => {
            setRecipeMode("rescue");
            goTo("recipe");
          }}
        />

        <AiPreview macros={macros} fridge={fridge} recipes={[...goalRecipes, rescueRecipe]} />
      </main>

      <footer className="mt-10 text-center text-[11px] leading-relaxed text-muted-foreground">
        Сервис носит информационный характер и не заменяет консультацию врача. Ссылки на доставку —
        партнёрские (реклама).
      </footer>

      <BottomNav onGo={goTo} onScan={() => goTo("scanner")} onOpenPro={() => openPro()} />

      <GoalDialog
        open={goalOpen}
        onOpenChange={setGoalOpen}
        macros={macros}
        onUpdateGoals={updateGoals}
      />

      <ScanDialog state={scan} proteinGoal={proteinGoal} onClose={() => setScan(null)} />
      <ProDialog
        open={proOpen}
        onOpenChange={setProOpen}
        reason={paywallReason}
        access={access}
        proteinLeft={proteinLeft}
        proteinGoal={proteinGoal}
        onSubscribe={(plan: PlanId) => {
          setProOpen(false);
          setAccess("trial");
          toast.success(`Пробная неделя началась (${TRIAL_DAYS} дней)`, {
            description: `Тариф: ${plan === "year" ? "год" : "месяц"}. В прототипе оплата не подключена.`,
          });
        }}
      />
    </div>
  );
}
