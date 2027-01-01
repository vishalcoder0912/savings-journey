import { describe, expect, it } from "vitest";

import {
  EMPTY_BUDGET,
  currentMoney,
  neededPerMonth,
  progressPercent,
  startingAmountFor,
  summarize,
  type BudgetState,
  type Entry,
} from "@/lib/budget";

const entries: Entry[] = [
  { id: "1", kind: "added", title: "Salary", amount: 20000, category: "", date: "2027-01-02" },
  {
    id: "2",
    kind: "spent",
    title: "Groceries",
    amount: 3000,
    category: "Food",
    date: "2027-01-05",
  },
  {
    id: "3",
    kind: "spent",
    title: "Shoes",
    amount: 2000,
    category: "Shopping",
    date: "2026-12-20",
  },
];
const state: BudgetState = { ...EMPTY_BUDGET, startingAmount: 50000, entries };

describe("budget rules", () => {
  it("money I have = starting money + added - spent", () => {
    expect(currentMoney(state)).toBe(65000);
  });

  it("setting the money I have keeps entries and lands on the new amount", () => {
    const next = { ...state, startingAmount: startingAmountFor(state, 80000) };
    expect(currentMoney(next)).toBe(80000);
  });

  it("saved this month = added - spent in that month only", () => {
    expect(summarize(entries, "2027-01")).toEqual({ added: 20000, spent: 3000, saved: 17000 });
  });

  it("progress is a percent capped between 0 and 100", () => {
    expect(progressPercent(17000, 20000)).toBe(85);
    expect(progressPercent(30000, 20000)).toBe(100);
    expect(progressPercent(-500, 20000)).toBe(0);
    expect(progressPercent(500, 0)).toBe(0);
  });

  it("yearly goal is split over the months left, counting this one", () => {
    expect(neededPerMonth(65000, 125000, 1)).toBe(5000);
    expect(neededPerMonth(65000, 125000, 12)).toBe(60000);
    expect(neededPerMonth(130000, 125000, 6)).toBe(0);
  });
});
