export type Theme = "light" | "dark";

// Mesma chave usada no script anti-flash do index.html
const THEME_KEY = "portfolio:theme";

const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark";

export function loadTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return isTheme(stored) ? stored : "dark";
  } catch {
    return "dark";
  }
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage bloqueado: o tema vale apenas para esta sessão
  }
}
