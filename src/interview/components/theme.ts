export const THEME_KEY = "codemap.theme";

/**
 * Runs before the page paints: applies the saved theme, or the system one, so there is no
 * flash of the wrong colours. Kept tiny and dependency-free on purpose.
 */
export const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem("${THEME_KEY}");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light";}catch(_){}})();`;
