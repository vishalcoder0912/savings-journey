import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SPEND_CATEGORIES, type Entry, type EntryKind } from "@/lib/budget";
import { cn } from "@/lib/utils";

interface EntryFormProps {
  today: string;
  onAdd: (entry: Omit<Entry, "id">) => void;
}

const KINDS: { kind: EntryKind; label: string }[] = [
  { kind: "spent", label: "I spent" },
  { kind: "added", label: "I added money" },
];

export function EntryForm({ today, onAdd }: EntryFormProps) {
  const [kind, setKind] = useState<EntryKind>("spent");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>("Food");
  const [date, setDate] = useState(today);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const value = Number(amount);
    if (!title.trim() || !Number.isFinite(value) || value <= 0 || !date) return;
    onAdd({
      kind,
      title: title.trim(),
      amount: value,
      category: kind === "spent" ? category : "Money added",
      date,
    });
    setTitle("");
    setAmount("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div
        className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1"
        role="group"
        aria-label="Entry type"
      >
        {KINDS.map((k) => (
          <button
            key={k.kind}
            type="button"
            aria-pressed={kind === k.kind}
            onClick={() => setKind(k.kind)}
            className={cn(
              "rounded-full px-3 py-2 text-sm font-medium transition-colors cursor-pointer",
              kind === k.kind
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {k.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor="entry-title">
          {kind === "spent" ? "What did you spend on?" : "Where is it from?"}
        </Label>
        <Input
          id="entry-title"
          required
          maxLength={80}
          value={title}
          placeholder={kind === "spent" ? "e.g. Groceries" : "e.g. Salary"}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="entry-amount">Amount (₹)</Label>
          <Input
            id="entry-amount"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            required
            value={amount}
            placeholder="0"
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="entry-date">Date</Label>
          <Input
            id="entry-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {kind === "spent" ? (
        <div className="space-y-2">
          <Label htmlFor="entry-category">Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="entry-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SPEND_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      <Button type="submit" className="w-full">
        {kind === "spent" ? "Add spending" : "Add money"}
      </Button>
    </form>
  );
}
