import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { InstallApp } from "@/components/budget/install-app";

afterEach(cleanup);

describe("browser installation", () => {
  it("offers instructions when the browser has no install prompt", () => {
    render(<InstallApp />);
    fireEvent.click(screen.getByRole("button", { name: "Install app" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Add to Home Screen");
    expect(screen.getByRole("dialog")).toHaveTextContent("published website");
  });

  it("opens the browser prompt when available and recognizes installation", async () => {
    render(<InstallApp />);
    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(event, { prompt, userChoice: Promise.resolve({ outcome: "accepted" }) });
    fireEvent(window, event);
    expect(event.defaultPrevented).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Install app" }));
    await waitFor(() => expect(prompt).toHaveBeenCalledTimes(1));
    fireEvent(window, new Event("appinstalled"));
    expect(screen.getByRole("button", { name: "App installed" })).toBeDisabled();
  });
});