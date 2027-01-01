import { useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TargetDialogProps {
  trigger: ReactNode;
  title: string;
  description: string;
  amountLabel: string;
  amount: number;
  /** When set, the dialog also asks for a name (used for the yearly goal). */
  nameLabel?: string;
  name?: string;
  onSave: (amount: number, name: string) => void;
}

export function TargetDialog({
  trigger,
  title,
  description,
  amountLabel,
  amount,
  nameLabel,
  name,
  onSave,
}: TargetDialogProps) {
  const [open, setOpen] = useState(false);
  const [amountText, setAmountText] = useState("");
  const [nameText, setNameText] = useState("");

  function handleOpenChange(next: boolean) {
    if (next) {
      setAmountText(amount > 0 ? String(amount) : "");
      setNameText(name ?? "");
    }
    setOpen(next);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const value = Number(amountText);
    if (!Number.isFinite(value) || value < 0) return;
    onSave(value, nameText.trim());
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit} className="space-y-5">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          {nameLabel ? (
            <div className="space-y-2">
              <Label htmlFor="target-name">{nameLabel}</Label>
              <Input
                id="target-name"
                value={nameText}
                maxLength={60}
                placeholder="e.g. New laptop"
                onChange={(e) => setNameText(e.target.value)}
              />
            </div>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="target-amount">{amountLabel}</Label>
            <Input
              id="target-amount"
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              required
              autoFocus
              value={amountText}
              placeholder="0"
              onChange={(e) => setAmountText(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
