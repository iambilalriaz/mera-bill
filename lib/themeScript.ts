export const THEME_STORAGE_KEY = "mera-bill:theme";

/**
 * Runs before first paint, so a dark-theme user never sees a white flash. Kept apart
 * from lib/theme.ts because the root layout, a server component, puts it in the page.
 */
export const THEME_SCRIPT = `try{var c=localStorage.getItem("${THEME_STORAGE_KEY}");document.documentElement.dataset.theme=c==="dark"||(c!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"}catch(e){}`;
