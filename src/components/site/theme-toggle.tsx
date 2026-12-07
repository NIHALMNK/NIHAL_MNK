"use client";

import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      className="btn-ghost"
      aria-label="Switch between dark and light theme"
      onClick={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}
    >
      Theme
    </button>
  );
}
