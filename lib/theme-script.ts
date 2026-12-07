/** Runs before paint to avoid theme flash. Keep in sync with ThemeToggle storage key. */
export const THEME_STORAGE_KEY = "ak-theme";

export const themeInitScript = `(function(){try{var k=${JSON.stringify(
  THEME_STORAGE_KEY,
)};var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark")t="dark";document.documentElement.setAttribute("data-theme",t);document.documentElement.style.colorScheme=t==="light"?"light":"dark";}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;
