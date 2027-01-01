import { Download, Check } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isInstallPrompt(event: Event): event is InstallPrompt {
  return "prompt" in event && typeof event.prompt === "function" && "userChoice" in event;
}

export function InstallApp() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)");
    const syncInstalled = () => setInstalled(standalone.matches ||
      ("standalone" in navigator && navigator.standalone === true));
    const capture = (event: Event) => {
      if (isInstallPrompt(event)) {
        event.preventDefault();
        setPrompt(event);
      }
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
      setShowHelp(false);
    };
    syncInstalled();
    standalone.addEventListener("change", syncInstalled);
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      standalone.removeEventListener("change", syncInstalled);
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!prompt) {
      setShowHelp(true);
      return;
    }
    setBusy(true);
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch {
      setShowHelp(true);
    } finally {
      setPrompt(null);
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="outline" onClick={install} disabled={installed || busy}>
        {installed ? <Check /> : <Download />}
        {installed ? "App installed" : busy ? "Opening…" : "Install app"}
      </Button>
      <Dialog open={showHelp} onOpenChange={setShowHelp}>
        <DialogContent className="max-w-[calc(100%_-_2rem)] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Install Budget Tracker</DialogTitle>
            <DialogDescription>Open your tracker from an icon on your phone or computer.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            <p className="rounded-lg border bg-muted p-3">Use the published website in a full browser tab, not inside this preview. Browser installation options vary.</p>
            <p><strong>Android / Chrome:</strong> Open the browser menu (⋮), then choose “Install app” or “Add to Home screen”.</p>
            <p><strong>iPhone / iPad:</strong> Open in Safari, tap Share, then “Add to Home Screen” and “Add”.</p>
            <p><strong>Computer / Chrome or Edge:</strong> Look for the install icon in the address bar, or “Install” in the browser menu.</p>
            <p className="text-muted-foreground">An internet connection is still needed. Your budget remains saved in this browser on this device; installation does not sync it across devices.</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}