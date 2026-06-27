/* =========================================================================
   PWA glue: service-worker registration + auto-update, install prompt banner,
   online/offline indicator, push-notification permission and Background Sync.
   ========================================================================= */
import { toast, el } from "./utils.js";
import { bus, setPref, getPrefs } from "./store.js";
import { queue } from "./db.js";

let deferredPrompt = null;

export function registerSW() {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register("service-worker.js");
      // Auto-update: when a new SW is waiting, activate then reload once.
      reg.addEventListener("updatefound", () => {
        const sw = reg.installing;
        sw?.addEventListener("statechange", () => {
          if (sw.state === "installed" && navigator.serviceWorker.controller) {
            toast("New version available — updating…", "info");
            sw.postMessage("SKIP_WAITING");
          }
        });
      });
      let refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (refreshing) return; refreshing = true; location.reload();
      });
    } catch (e) { console.warn("SW registration failed:", e); }

    navigator.serviceWorker.addEventListener("message", (e) => {
      if (e.data?.type === "FLUSH_QUEUE") flushQueue();
    });
  });
}

/* ---- Install prompt ---- */
export function setupInstall() {
  const banner = document.getElementById("install-banner");
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); deferredPrompt = e;
    if (sessionStorage.getItem("gbb:install-dismissed")) return;
    showBanner(banner);
    bus.emit("installable", true);
  });
  window.addEventListener("appinstalled", () => {
    toast("App installed — enjoy! 🩸", "success"); deferredPrompt = null; banner.classList.remove("show");
    bus.emit("installable", false);
  });
}

function showBanner(banner) {
  banner.innerHTML = `
    <div class="card glass p-4 flex items-center gap-3 shadow-glow">
      <div class="w-11 h-11 rounded-xl grid place-items-center bg-brand text-white text-xl shrink-0"><i class="bi bi-download"></i></div>
      <div class="flex-1 min-w-0">
        <div class="font-bold">Install Blood Bank app</div>
        <div class="text-sm text-muted truncate">Works offline, faster, with a home-screen icon.</div>
      </div>
      <button class="btn btn-primary btn-sm" data-install>Install</button>
      <button class="btn btn-ghost btn-sm" data-dismiss aria-label="Dismiss"><i class="bi bi-x-lg"></i></button>
    </div>`;
  banner.classList.add("show");
  banner.querySelector("[data-install]").onclick = promptInstall;
  banner.querySelector("[data-dismiss]").onclick = () => { banner.classList.remove("show"); sessionStorage.setItem("gbb:install-dismissed", "1"); };
}

export async function promptInstall() {
  const banner = document.getElementById("install-banner");
  if (!deferredPrompt) {
    toast("To install: use your browser menu → ‘Install app’ / ‘Add to Home screen’.", "info", 5000);
    return;
  }
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === "accepted") banner?.classList.remove("show");
  deferredPrompt = null;
}
export function canInstall() { return !!deferredPrompt; }

/* ---- Online / offline ---- */
export function setupConnectivity() {
  const update = () => {
    bus.emit("connectivity", navigator.onLine);
    document.documentElement.classList.toggle("is-offline", !navigator.onLine);
    if (!navigator.onLine) toast("You are offline — changes will sync later.", "warn", 2600);
    else flushQueue();
  };
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
}

/* ---- Background sync / queue flush ---- */
export async function requestSync() {
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg && "sync" in reg) await reg.sync.register("gbb-sync-queue");
    else flushQueue();
  } catch { flushQueue(); }
}
export function flushQueue() {
  const items = queue.flush();
  if (items.length) { toast(`Synced ${items.length} pending action${items.length > 1 ? "s" : ""}.`, "success"); bus.emit("queue:flushed", items); }
}

/* ---- Push notifications ---- */
export async function enableNotifications() {
  if (!("Notification" in window)) { toast("Notifications not supported on this device.", "warn"); return false; }
  const perm = await Notification.requestPermission();
  const ok = perm === "granted";
  setPref("notifications", ok);
  if (ok) {
    toast("Notifications enabled.", "success");
    try { (await navigator.serviceWorker.ready).showNotification("Notifications on 🔔", { body: "We'll alert you about emergency blood requests near you.", icon: "icons/icon-192.png" }); } catch (_) {}
  } else toast("Notifications blocked. Enable them in browser settings.", "warn");
  return ok;
}
export function notify(title, body, url = "#/") {
  if (getPrefs().notifications && "Notification" in window && Notification.permission === "granted") {
    navigator.serviceWorker?.ready.then((reg) => reg.showNotification(title, { body, icon: "icons/icon-192.png", data: url, vibrate: [60, 30, 60] }));
  }
}
