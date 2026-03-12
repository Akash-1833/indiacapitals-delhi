import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import React from "react";
import { ThemeToggle } from "@/components/dashboard/ThemeToggle";

// ── Mock localStorage ──
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
  };
})();

// ── Mock matchMedia ──
let darkPreference = false;
const mediaListeners: Array<() => void> = [];

const matchMediaMock = vi.fn((query: string) => ({
  matches: query === "(prefers-color-scheme: dark)" ? darkPreference : false,
  media: query,
  addEventListener: vi.fn((_event: string, handler: () => void) => {
    mediaListeners.push(handler);
  }),
  removeEventListener: vi.fn((_event: string, handler: () => void) => {
    const idx = mediaListeners.indexOf(handler);
    if (idx > -1) mediaListeners.splice(idx, 1);
  }),
  addListener: vi.fn(),
  removeListener: vi.fn(),
  onchange: null,
  dispatchEvent: vi.fn(),
}));

beforeEach(() => {
  localStorageMock.clear();
  vi.clearAllMocks();
  darkPreference = false;
  mediaListeners.length = 0;
  Object.defineProperty(window, "localStorage", { value: localStorageMock, writable: true });
  Object.defineProperty(window, "matchMedia", { value: matchMediaMock, writable: true });
  document.documentElement.classList.remove("dark");
});

afterEach(() => {
  document.documentElement.classList.remove("dark");
});

// ─────────────────────────────────────────
// ThemeToggle — simple toggle variant
// ─────────────────────────────────────────

describe("ThemeToggle (toggle variant)", () => {
  it("renders toggle button", () => {
    render(<ThemeToggle variant="toggle" />);
    expect(screen.getByTestId("theme-toggle")).toBeInTheDocument();
  });

  it("shows moon icon in light mode", () => {
    render(<ThemeToggle variant="toggle" />);
    expect(screen.getByLabelText("Switch to dark mode")).toBeInTheDocument();
  });

  it("toggles to dark mode on click", () => {
    render(<ThemeToggle variant="toggle" />);
    fireEvent.click(screen.getByTestId("theme-toggle"));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("shows sun icon after switching to dark mode", () => {
    render(<ThemeToggle variant="toggle" />);
    fireEvent.click(screen.getByTestId("theme-toggle"));
    expect(screen.getByLabelText("Switch to light mode")).toBeInTheDocument();
  });

  it("toggles back to light mode on second click", () => {
    render(<ThemeToggle variant="toggle" />);
    fireEvent.click(screen.getByTestId("theme-toggle"));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    fireEvent.click(screen.getByTestId("theme-toggle"));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("persists dark theme to localStorage", () => {
    render(<ThemeToggle variant="toggle" />);
    fireEvent.click(screen.getByTestId("theme-toggle"));
    expect(localStorageMock.setItem).toHaveBeenCalledWith("tatva-theme", "dark");
  });

  it("persists light theme to localStorage", () => {
    render(<ThemeToggle variant="toggle" />);
    fireEvent.click(screen.getByTestId("theme-toggle"));
    fireEvent.click(screen.getByTestId("theme-toggle"));
    expect(localStorageMock.setItem).toHaveBeenCalledWith("tatva-theme", "light");
  });
});

// ─────────────────────────────────────────
// ThemeToggle — selector variant (light/dark/system)
// ─────────────────────────────────────────

describe("ThemeToggle (selector variant)", () => {
  it("renders 3-option selector", () => {
    render(<ThemeToggle variant="selector" />);
    expect(screen.getByTestId("theme-selector")).toBeInTheDocument();
    expect(screen.getByTestId("theme-light")).toBeInTheDocument();
    expect(screen.getByTestId("theme-dark")).toBeInTheDocument();
    expect(screen.getByTestId("theme-system")).toBeInTheDocument();
  });

  it("defaults to system theme", () => {
    render(<ThemeToggle variant="selector" />);
    expect(screen.getByTestId("theme-system")).toHaveAttribute("aria-checked", "true");
  });

  it("switches to dark when dark button clicked", () => {
    render(<ThemeToggle variant="selector" />);
    fireEvent.click(screen.getByTestId("theme-dark"));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(screen.getByTestId("theme-dark")).toHaveAttribute("aria-checked", "true");
  });

  it("switches to light when light button clicked", () => {
    render(<ThemeToggle variant="selector" />);
    fireEvent.click(screen.getByTestId("theme-dark"));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    fireEvent.click(screen.getByTestId("theme-light"));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(screen.getByTestId("theme-light")).toHaveAttribute("aria-checked", "true");
  });

  it("uses role=radiogroup for the selector", () => {
    render(<ThemeToggle variant="selector" />);
    expect(screen.getByRole("radiogroup")).toBeInTheDocument();
  });

  it("each option has role=radio", () => {
    render(<ThemeToggle variant="selector" />);
    const radios = screen.getAllByRole("radio");
    expect(radios.length).toBe(3);
  });

  it("each option has an aria-label", () => {
    render(<ThemeToggle variant="selector" />);
    expect(screen.getByLabelText("Light theme")).toBeInTheDocument();
    expect(screen.getByLabelText("Dark theme")).toBeInTheDocument();
    expect(screen.getByLabelText("System theme")).toBeInTheDocument();
  });

  it("saves preference to localStorage", () => {
    render(<ThemeToggle variant="selector" />);
    fireEvent.click(screen.getByTestId("theme-dark"));
    expect(localStorageMock.setItem).toHaveBeenCalledWith("tatva-theme", "dark");
  });
});

// ─────────────────────────────────────────
// System preference detection
// ─────────────────────────────────────────

describe("System preference detection", () => {
  it("applies dark mode when system prefers dark", () => {
    darkPreference = true;
    render(<ThemeToggle variant="selector" />);
    // System mode + dark preference → dark class applied
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("applies light mode when system prefers light", () => {
    darkPreference = false;
    render(<ThemeToggle variant="selector" />);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});

// ─────────────────────────────────────────
// localStorage persistence
// ─────────────────────────────────────────

describe("Theme persistence", () => {
  it("reads stored theme on mount", () => {
    localStorageMock.getItem.mockReturnValueOnce("dark");
    render(<ThemeToggle variant="selector" />);
    expect(localStorageMock.getItem).toHaveBeenCalledWith("tatva-theme");
  });
});

// ─────────────────────────────────────────
// Accessibility & keyboard tests
// ─────────────────────────────────────────

describe("Accessibility", () => {
  it("toggle button is focusable via Tab (has no tabindex=-1)", () => {
    render(<ThemeToggle variant="toggle" />);
    const btn = screen.getByTestId("theme-toggle");
    expect(btn.tagName).toBe("BUTTON");
    expect(btn).not.toHaveAttribute("tabindex", "-1");
  });

  it("selector buttons are focusable", () => {
    render(<ThemeToggle variant="selector" />);
    const buttons = screen.getAllByRole("radio");
    buttons.forEach((btn) => {
      expect(btn.tagName).toBe("BUTTON");
      expect(btn).not.toHaveAttribute("tabindex", "-1");
    });
  });

  it("toggle can be activated via keyboard (native button handles Enter/Space)", () => {
    render(<ThemeToggle variant="toggle" />);
    const btn = screen.getByTestId("theme-toggle");
    // Native <button> elements automatically handle Enter and Space key presses
    // as click events. We verify it's a real button, not a div with onClick.
    expect(btn.tagName).toBe("BUTTON");
    expect(btn).not.toHaveAttribute("disabled");
    // Clicking should work (which Enter/Space do natively on buttons)
    fireEvent.click(btn);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("selector radio has aria-checked reflecting current state", () => {
    render(<ThemeToggle variant="selector" />);
    fireEvent.click(screen.getByTestId("theme-dark"));
    expect(screen.getByTestId("theme-dark")).toHaveAttribute("aria-checked", "true");
    expect(screen.getByTestId("theme-light")).toHaveAttribute("aria-checked", "false");
    expect(screen.getByTestId("theme-system")).toHaveAttribute("aria-checked", "false");
  });

  it("selector has aria-label for the group", () => {
    render(<ThemeToggle variant="selector" />);
    expect(screen.getByLabelText("Theme selector")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────
// CSS focus-visible (structural test)
// ─────────────────────────────────────────

describe("CSS accessibility rules", () => {
  it("focus-visible buttons are keyboard-accessible", () => {
    // Structural test: ThemeToggle buttons should be native button elements (keyboard-operable)
    render(<ThemeToggle variant="toggle" />);
    const btn = screen.getByTestId("theme-toggle");
    expect(btn).toBeInstanceOf(HTMLButtonElement);
  });

  it("selector buttons are all native buttons for keyboard access", () => {
    render(<ThemeToggle variant="selector" />);
    const buttons = screen.getAllByRole("radio");
    buttons.forEach((btn) => {
      expect(btn).toBeInstanceOf(HTMLButtonElement);
    });
  });
});
