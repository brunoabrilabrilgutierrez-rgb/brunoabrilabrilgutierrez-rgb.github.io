import { useEffect, useState } from "react";
import { storage } from "../lib/storage";

export type ThemePreference = "light" | "dark" | "system";

export function useTheme() {
  const [theme, setTheme] = useState<ThemePreference>(
    () => storage.read<ThemePreference>("chronotrack.theme") ?? "system",
  );

  useEffect(() => {
    storage.write("chronotrack.theme", theme);
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    const dark = theme === "dark" || (theme === "system" && prefersDark);
    document.documentElement.classList.toggle("dark", dark);
  }, [theme]);

  return { theme, setTheme };
}
