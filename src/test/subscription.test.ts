import { describe, expect, it } from "vitest";

import { canScan, formatRub, perMonth, yearSavingsPercent } from "@/lib/subscription";

describe("plans", () => {
  it("shows the year plan as 124 ₽ per month", () => {
    expect(perMonth("year")).toBe(124);
    expect(perMonth("month")).toBe(299);
  });

  it("year plan is 58% cheaper than twelve months", () => {
    expect(yearSavingsPercent()).toBe(58);
  });

  it("formats rubles with a non-breaking space", () => {
    expect(formatRub(1490)).toBe("1\u00a0490\u00a0₽");
    expect(formatRub(299)).toBe("299\u00a0₽");
  });
});

describe("free limits", () => {
  it("allows one free product scan and one free receipt, then asks to subscribe", () => {
    expect(canScan("free", "product", 0)).toBe(true);
    expect(canScan("free", "product", 1)).toBe(false);
    expect(canScan("free", "receipt", 0)).toBe(true);
    expect(canScan("free", "receipt", 1)).toBe(false);
  });

  it("never limits a trial", () => {
    expect(canScan("trial", "product", 50)).toBe(true);
  });
});
