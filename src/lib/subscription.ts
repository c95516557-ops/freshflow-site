// Pure rules for plans, trial and free limits. Numbers come from the unit-economics model:
// 7-day trial, then hard paywall; 299 ₽/мес or 1 490 ₽/год.

export type PlanId = "year" | "month";
export type Access = "free" | "trial";
export type ScanKind = "product" | "receipt";

export const TRIAL_DAYS = 7;
export const FREE_LIMITS: Record<ScanKind, number> = { product: 1, receipt: 1 };

export const PLAN_PRICE: Record<PlanId, number> = { year: 1490, month: 299 };

/** 1490 -> "1 490" (non-breaking space as thousands separator). */
export function formatRub(n: number): string {
  return `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")}\u00a0₽`;
}

/** Monthly equivalent, rounded to whole rubles. */
export function perMonth(plan: PlanId): number {
  return plan === "year" ? Math.round(PLAN_PRICE.year / 12) : PLAN_PRICE.month;
}

/** How much cheaper the year plan is than twelve monthly payments, in percent. */
export function yearSavingsPercent(): number {
  return Math.round((1 - PLAN_PRICE.year / (PLAN_PRICE.month * 12)) * 100);
}

/** Free users get a limited number of scans of each kind; trial and Pro are unlimited. */
export function canScan(access: Access, kind: ScanKind, used: number): boolean {
  return access !== "free" || used < FREE_LIMITS[kind];
}
