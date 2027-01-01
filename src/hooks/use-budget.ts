import { useCallback, useEffect, useState } from "react";

import { EMPTY_BUDGET, type BudgetState, type Entry } from "@/lib/budget";

const STORAGE_KEY = "budget-tracker:v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isEntry(v: unknown): v is Entry {
  if (!isRecord(v)) return false;
  return (
    typeof v["id"] === "string" &&
    (v["kind"] === "spent" || v["kind"] === "added") &&
    typeof v["title"] === "string" &&
    typeof v["amount"] === "number" &&
    typeof v["category"] === "string" &&
    typeof v["date"] === "string"
  );
}

function num(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function parse(raw: string | null): BudgetState {
  if (!raw) return EMPTY_BUDGET;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return EMPTY_BUDGET;
    const d = data;
    const list = d["entries"];
    return {
      startingAmount: num(d["startingAmount"]),
      monthlyTarget: num(d["monthlyTarget"]),
      goalName: typeof d["goalName"] === "string" ? d["goalName"] : "",
      goalAmount: num(d["goalAmount"]),
      entries: Array.isArray(list) ? list.filter(isEntry) : [],
    };
  } catch {
    return EMPTY_BUDGET;
  }
}

/** Budget data kept in this browser. `ready` turns true once the saved data has been read. */
export function useBudget() {
  const [state, setState] = useState<BudgetState>(EMPTY_BUDGET);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(parse(window.localStorage.getItem(STORAGE_KEY)));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, ready]);

  const update = useCallback((patch: Partial<BudgetState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const addEntry = useCallback((entry: Omit<Entry, "id">) => {
    setState((prev) => ({
      ...prev,
      entries: [{ ...entry, id: crypto.randomUUID() }, ...prev.entries],
    }));
  }, []);

  const removeEntry = useCallback((id: string) => {
    setState((prev) => ({ ...prev, entries: prev.entries.filter((e) => e.id !== id) }));
  }, []);

  return { state, ready, update, addEntry, removeEntry };
}
