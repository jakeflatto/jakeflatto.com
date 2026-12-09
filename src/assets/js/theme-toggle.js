(function () {
  const toggle = document.querySelector(".theme-toggle");
  if (!toggle) return;

  const storageKey = "site-theme";

  function setTheme(theme, persist) {
    document.documentElement.dataset.theme = theme;
    const isDark = theme === "dark";
    toggle.setAttribute("aria-pressed", String(isDark));
    toggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);

    if (persist) {
      try {
        localStorage.setItem(storageKey, theme);
      } catch (error) {
        console.warn("Unable to save the theme preference.", error);
      }
    }
  }

  setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light", false);

  toggle.addEventListener("click", function () {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme, true);
  });
})();
