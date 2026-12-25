import { DATA_KEY, LEGACY_THEME_KEY } from "../storage/schema";

/**
 * Runs before the page paints: applies the saved theme (from the storage document, or the
 * prototype's old key), or the system one, so there is no flash of the wrong colours.
 * Kept tiny and dependency-free on purpose; any error falls back to the system theme.
 */
export const THEME_SCRIPT = `(function(){try{var s=null;try{var d=JSON.parse(localStorage.getItem("${DATA_KEY}")||"null");s=d&&d.prefs&&d.prefs.theme||null}catch(_){}if(!s)s=localStorage.getItem("${LEGACY_THEME_KEY}");var k=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;var e=document.documentElement;e.classList.toggle("dark",k);e.style.colorScheme=k?"dark":"light";}catch(_){}})();`;
