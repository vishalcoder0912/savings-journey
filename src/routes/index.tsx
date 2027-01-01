import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";

import { InstallApp } from "@/components/budget/install-app";
import { EntryForm } from "@/components/budget/entry-form";
import { TargetDialog } from "@/components/budget/target-dialog";
import { Button } from "@/components/ui/button";
import { useBudget } from "@/hooks/use-budget";
import {
  currentMoney,
  formatMoney,
  monthsLeftInYear,
  neededPerMonth,
  progressPercent,
  spendingByCategory,
  startingAmountFor,
  summarize,
  toDateString,
} from "@/lib/budget";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "Track the money you have, what you spend, your monthly saving target and your goal for the year.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Budget Tracker — savings, spending and targets" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Budget Tracker — savings, spending and targets" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section className={cn("rounded-2xl border bg-card p-5 shadow-xs sm:p-6", className)}>
      {children}
    </section>
  );
}

function Bar({ percent, tone }: { percent: number; tone: "primary" | "gold" | "spend" }) {
  return (
    <div
      className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500",
          tone === "primary" && "bg-primary",
          tone === "gold" && "bg-gold",
          tone === "spend" && "bg-spend",
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function EditButton({
  label,
  onDark,
  className,
  ...props
}: ComponentProps<typeof Button> & { label: string; onDark?: boolean }) {
  // Spreads the rest so a dialog trigger can attach its click handler and ref.
  return (
    <Button
      {...props}
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      className={cn(
        "shrink-0",
        onDark &&
          "text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground",
        className,
      )}
    >
      <Pencil />
    </Button>
  );
}

function Index() {
  const { state, ready, update, addEntry, removeEntry } = useBudget();
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    setToday(toDateString(new Date()));
  }, []);

  if (!ready || !today) {
    return <div className="min-h-screen bg-background" aria-busy="true" />;
  }

  const monthKey = today.slice(0, 7);
  const year = today.slice(0, 4);
  const monthNumber = Number(today.slice(5, 7));
  const monthName = new Date(`${today}T00:00:00`).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const money = currentMoney(state);
  const month = summarize(state.entries, monthKey);
  const monthPercent = progressPercent(month.saved, state.monthlyTarget);
  const goalPercent = progressPercent(money, state.goalAmount);
  const goalLeft = Math.max(0, state.goalAmount - money);
  const perMonth = neededPerMonth(money, state.goalAmount, monthNumber);
  const categories = spendingByCategory(state.entries, monthKey);
  const topCategory = categories[0]?.amount ?? 0;
  const entries = state.entries.toSorted((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
              {monthName}
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Budget Tracker
            </h1>
          </div>
          <InstallApp />
        </header>

        <div className="grid gap-5 lg:grid-cols-5">
          <section className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-sm sm:p-8 lg:col-span-3">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium uppercase tracking-widest opacity-80">
                Money I have
              </p>
              <TargetDialog
                trigger={<EditButton label="Set money I have" onDark />}
                title="Money I have"
                description="Enter how much money you have right now."
                amountLabel="Amount (₹)"
                amount={money}
                onSave={(value) => update({ startingAmount: startingAmountFor(state, value) })}
              />
            </div>
            <p
              className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl"
              data-testid="money"
            >
              {formatMoney(money)}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-primary-foreground/20 pt-5">
              <div>
                <p className="flex items-center gap-1 text-sm opacity-80">
                  <ArrowUpRight className="size-4" /> Added this month
                </p>
                <p className="mt-1 text-xl font-semibold" data-testid="month-added">
                  {formatMoney(month.added)}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-sm opacity-80">
                  <ArrowDownRight className="size-4" /> Spent this month
                </p>
                <p className="mt-1 text-xl font-semibold" data-testid="month-spent">
                  {formatMoney(month.spent)}
                </p>
              </div>
            </div>
          </section>

          <div className="grid gap-5 lg:col-span-2">
            <Panel>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-semibold">Monthly saving target</h2>
                  <p className="text-sm text-muted-foreground">Added minus spent this month</p>
                </div>
                <TargetDialog
                  trigger={<EditButton label="Set monthly saving target" />}
                  title="Monthly saving target"
                  description="How much do you want to save every month?"
                  amountLabel="Target per month (₹)"
                  amount={state.monthlyTarget}
                  onSave={(value) => update({ monthlyTarget: value })}
                />
              </div>
              {state.monthlyTarget > 0 ? (
                <div className="mt-4 space-y-2">
                  <p className="text-sm" data-testid="month-progress">
                    <span className={cn("text-2xl font-semibold", month.saved < 0 && "text-spend")}>
                      {formatMoney(month.saved)}
                    </span>{" "}
                    <span className="text-muted-foreground">
                      of {formatMoney(state.monthlyTarget)}
                    </span>
                  </p>
                  <Bar percent={monthPercent} tone="primary" />
                  <p className="text-sm text-muted-foreground">
                    {month.saved >= state.monthlyTarget
                      ? "Target reached this month."
                      : `${formatMoney(state.monthlyTarget - month.saved)} more to reach it.`}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  No target yet. Tap the pencil to set how much you want to save each month.
                </p>
              )}
            </Panel>

            <Panel>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-semibold">Goal for {year}</h2>
                  <p className="truncate text-sm text-muted-foreground">
                    {state.goalName || "Something you want to buy"}
                  </p>
                </div>
                <TargetDialog
                  trigger={<EditButton label="Set yearly goal" />}
                  title={`Goal for ${year}`}
                  description="What are you saving for this year, and how much does it cost?"
                  nameLabel="What do you want to buy?"
                  name={state.goalName}
                  amountLabel="Amount needed (₹)"
                  amount={state.goalAmount}
                  onSave={(value, name) => update({ goalAmount: value, goalName: name })}
                />
              </div>
              {state.goalAmount > 0 ? (
                <div className="mt-4 space-y-2">
                  <p className="text-sm" data-testid="goal-progress">
                    <span className="text-2xl font-semibold">{goalPercent}%</span>{" "}
                    <span className="text-muted-foreground">
                      · {formatMoney(money)} of {formatMoney(state.goalAmount)}
                    </span>
                  </p>
                  <Bar percent={goalPercent} tone="gold" />
                  <p className="text-sm text-muted-foreground" data-testid="goal-hint">
                    {goalLeft === 0
                      ? "You have enough for this goal."
                      : `Save ${formatMoney(perMonth)} a month for the ${monthsLeftInYear(monthNumber)} months left to get there.`}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  No goal yet. Tap the pencil to set what you want to buy this year.
                </p>
              )}
            </Panel>
          </div>

          <Panel className="lg:col-span-2">
            <h2 className="mb-4 font-display text-xl font-semibold">Add an entry</h2>
            <EntryForm today={today} onAdd={addEntry} />
          </Panel>

          <Panel className="lg:col-span-3">
            <h2 className="font-display text-xl font-semibold">Where it went this month</h2>
            {categories.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {categories.map((c) => (
                  <li key={c.category} className="space-y-1.5">
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="font-medium">{c.category}</span>
                      <span className="text-muted-foreground">{formatMoney(c.amount)}</span>
                    </div>
                    <Bar percent={progressPercent(c.amount, topCategory)} tone="spend" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Nothing spent this month yet. Spending you add will be grouped here.
              </p>
            )}
          </Panel>

          <Panel className="lg:col-span-5">
            <h2 className="font-display text-xl font-semibold">All entries</h2>
            {entries.length > 0 ? (
              <ul className="mt-3 divide-y">
                {entries.map((e) => (
                  <li
                    key={e.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{e.title}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {e.category} ·{" "}
                        {new Date(`${e.date}T00:00:00`).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <span
                        className={cn(
                          "font-semibold tabular-nums",
                          e.kind === "spent" ? "text-spend" : "text-gain",
                        )}
                      >
                        {e.kind === "spent" ? "−" : "+"}
                        {formatMoney(e.amount)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${e.title}`}
                        onClick={() => removeEntry(e.id)}
                        className="text-muted-foreground"
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                No entries yet. Add what you spend or the money you put in, and it will show up
                here.
              </p>
            )}
          </Panel>
        </div>
      </main>
    </div>
  );
}
