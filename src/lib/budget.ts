// Money rules for the budget tracker. Pure functions, covered by src/test/budget.test.ts.

export type EntryKind = "spent" | "added";

export interface Entry {
  id: string;
  kind: EntryKind;
  title: string;
  amount: number;
  category: string;
  /** Local date, YYYY-MM-DD */
  date: string;
}

export interface BudgetState {
  /** Money the user had before any entries were recorded. */
  startingAmount: number;
  monthlyTarget: number;
  goalName: string;
  goalAmount: number;
  entries: Entry[];
}

export const EMPTY_BUDGET: BudgetState = {
  startingAmount: 0,
  monthlyTarget: 0,
  goalName: "",
  goalAmount: 0,
  entries: [],
};

export const SPEND_CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Fun",
  "Health",
  "Other",
] as const;

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatMoney(amount: number): string {
  return rupees.format(Math.round(amount));
}

function signed(entry: Entry): number {
  return entry.kind === "added" ? entry.amount : -entry.amount;
}

/** Money the user has right now: what they started with, plus money added, minus money spent. */
export function currentMoney(state: BudgetState): number {
  return state.entries.reduce((sum, e) => sum + signed(e), state.startingAmount);
}

/** Starting amount that makes the current money equal `desired`, keeping all entries. */
export function startingAmountFor(state: BudgetState, desired: number): number {
  return desired - (currentMoney(state) - state.startingAmount);
}

export interface PeriodSummary {
  added: number;
  spent: number;
  /** added - spent; negative when more was spent than added. */
  saved: number;
}

/** Totals for entries whose date starts with `prefix` ("2027-01" for a month, "2027" for a year). */
export function summarize(entries: Entry[], prefix: string): PeriodSummary {
  let added = 0;
  let spent = 0;
  for (const e of entries) {
    if (!e.date.startsWith(prefix)) continue;
    if (e.kind === "added") added += e.amount;
    else spent += e.amount;
  }
  return { added, spent, saved: added - spent };
}

/** Progress toward a target as a whole percent between 0 and 100. */
export function progressPercent(value: number, target: number): number {
  if (target <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((value / target) * 100)));
}

/** Months left in the year, counting the current one. `month` is 1-12. */
export function monthsLeftInYear(month: number): number {
  return 12 - month + 1;
}

/** How much to save each remaining month of the year to reach the goal. */
export function neededPerMonth(money: number, goalAmount: number, month: number): number {
  const remaining = goalAmount - money;
  if (remaining <= 0) return 0;
  return Math.ceil(remaining / monthsLeftInYear(month));
}

export function spendingByCategory(
  entries: Entry[],
  prefix: string,
): { category: string; amount: number }[] {
  const totals = new Map<string, number>();
  for (const e of entries) {
    if (e.kind !== "spent" || !e.date.startsWith(prefix)) continue;
    totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
  }
  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .toSorted((a, b) => b.amount - a.amount);
}

export function toDateString(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
