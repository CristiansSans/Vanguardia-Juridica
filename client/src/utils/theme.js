export const VALID_THEMES = ["light", "dark"];

export function themeFromConfiguration(configuration) {
  const value = configuration?.theme;
  return VALID_THEMES.includes(value) ? value : "light";
}

export function toggleTheme(current) {
  return current === "dark" ? "light" : "dark";
}
