function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("signalscope-theme", theme);
  const button = document.querySelector("#theme-button");
  button.innerHTML = theme === "dark" ? '<span aria-hidden="true">☼</span>' : '<span aria-hidden="true">◐</span>';
  button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
}

export function initializeTheme() {
  applyTheme(localStorage.getItem("signalscope-theme") === "light" ? "light" : "dark");
}

export function toggleTheme() {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
}
