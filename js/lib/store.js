/* =========================================================================
   Tiny reactive store + pub/sub event bus shared across the app.
   Handles theme (light/dark/auto), accessibility prefs and the current user.
   ========================================================================= */

const listeners = new Map();
export const bus = {
  on(event, fn) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(fn);
    return () => listeners.get(event)?.delete(fn);
  },
  emit(event, payload) { listeners.get(event)?.forEach((fn) => fn(payload)); },
};

const PREF_KEY = "gbb:prefs";
const defaults = { theme: "auto", highContrast: false, largeFont: false, notifications: false };
let prefs = { ...defaults, ...safeParse(localStorage.getItem(PREF_KEY)) };

function safeParse(s) { try { return JSON.parse(s) || {}; } catch { return {}; } }
function savePrefs() { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); }

export function getPrefs() { return { ...prefs }; }
export function setPref(key, value) {
  prefs[key] = value; savePrefs(); applyTheme(); bus.emit("prefs", getPrefs());
}

export function applyTheme() {
  const mql = window.matchMedia("(prefers-color-scheme: dark)");
  const dark = prefs.theme === "dark" || (prefs.theme === "auto" && mql.matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.classList.toggle("hc", !!prefs.highContrast);
  document.documentElement.classList.toggle("fontlg", !!prefs.largeFont);
}

/* react to OS theme changes when in auto mode */
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (prefs.theme === "auto") applyTheme(); });

/* ---- current user ---- */
const USER_KEY = "gbb:currentUser";
export function getUser() { return safeParse(localStorage.getItem(USER_KEY))?.id ? safeParse(localStorage.getItem(USER_KEY)) : null; }
export function setUser(user) {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
  bus.emit("user", user);
}
