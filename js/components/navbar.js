/* =========================================================================
   Top navigation bar + mobile drawer + mobile bottom tab bar.
   Reflects auth state, theme, notification count and offline status.
   ========================================================================= */
import { getRoute } from "../lib/router.js";
import { bus, getPrefs, setPref } from "../lib/store.js";
import { currentUser, logout, isAdmin } from "../lib/auth.js";
import { db } from "../lib/db.js";
import { esc, initials, avatarStyle } from "../lib/utils.js";
import { promptInstall, enableNotifications } from "../lib/pwa.js";

const NAV = [
  { href: "#/", label: "Home", icon: "bi-house-door" },
  { href: "#/find-blood", label: "Find Blood", icon: "bi-search-heart" },
  { href: "#/find-donor", label: "Find Donor", icon: "bi-people" },
  { href: "#/hospitals", label: "Hospitals", icon: "bi-hospital" },
  { href: "#/camps", label: "Camps", icon: "bi-calendar-event" },
  { href: "#/dashboard", label: "Dashboard", icon: "bi-graph-up" },
  { href: "#/news", label: "News", icon: "bi-newspaper" },
  { href: "#/tools", label: "Tools", icon: "bi-calculator" },
  { href: "#/about", label: "About", icon: "bi-info-circle" },
  { href: "#/contact", label: "Contact", icon: "bi-envelope" },
];

function unread() { return db.all("notifications").filter((n) => !n.read).length; }

export function renderNavbar() {
  const host = document.getElementById("navbar");
  const path = "#" + (getRoute()?.path || "/");
  const user = currentUser();
  const prefs = getPrefs();
  const themeIcon = prefs.theme === "dark" ? "bi-moon-stars-fill" : prefs.theme === "light" ? "bi-sun-fill" : "bi-circle-half";
  const n = unread();

  host.innerHTML = `
  <div class="sticky top-0 z-50 glass border-b border-line">
    <div class="container-app flex items-center gap-3 h-16">
      <a href="#/" class="flex items-center gap-2 shrink-0">
        <span class="w-9 h-9 rounded-xl grid place-items-center text-white text-lg" style="background:linear-gradient(135deg,#f43f5e,#be123c)"><i class="bi bi-droplet-fill"></i></span>
        <span class="leading-tight hidden sm:block">
          <span class="block font-extrabold tracking-tight">Gaibandha Blood Bank</span>
          <span class="block text-[11px] text-muted -mt-0.5">Every Drop Saves a Life</span>
        </span>
      </a>

      <nav class="hidden lg:flex items-center gap-1 ml-2 flex-1">
        ${NAV.map((i) => `<a href="${i.href}" class="nav-link ${path === i.href ? "active" : ""}">${i.label}</a>`).join("")}
        ${isAdmin() ? `<a href="#/admin" class="nav-link ${path === "#/admin" ? "active" : ""}">Admin</a>` : ""}
      </nav>

      <div class="flex items-center gap-1.5 ml-auto">
        <a href="#/request/new" class="btn btn-primary btn-sm hidden sm:inline-flex"><i class="bi bi-broadcast"></i> Emergency</a>
        <button class="btn btn-ghost btn-sm" data-install title="Install app"><i class="bi bi-download"></i></button>
        <a href="#/notifications" class="btn btn-ghost btn-sm relative" title="Notifications">
          <i class="bi bi-bell"></i>
          ${n ? `<span class="absolute -top-1 -right-1 bg-brand text-white text-[10px] font-bold rounded-full w-4 h-4 grid place-items-center">${n > 9 ? "9+" : n}</span>` : ""}
        </a>
        <button class="btn btn-ghost btn-sm" data-theme title="Theme"><i class="bi ${themeIcon}"></i></button>
        ${user ? `
          <a href="#/profile" class="w-9 h-9 rounded-full grid place-items-center text-white text-sm font-bold" style="${avatarStyle(user.name)}" title="${esc(user.name)}">${initials(user.name)}</a>
        ` : `<a href="#/login" class="btn btn-ghost btn-sm hidden sm:inline-flex"><i class="bi bi-person"></i> Login</a>`}
        <button class="btn btn-ghost btn-sm lg:hidden" data-menu aria-label="Menu"><i class="bi bi-list text-xl"></i></button>
      </div>
    </div>
  </div>

  <!-- mobile drawer -->
  <div class="fixed inset-0 z-50 lg:hidden hidden" data-drawer>
    <div class="absolute inset-0 bg-black/50" data-drawer-close></div>
    <div class="absolute right-0 top-0 bottom-0 w-80 max-w-[85vw] bg-surface border-l border-line p-4 overflow-auto">
      <div class="flex items-center justify-between mb-4">
        <span class="font-extrabold">Menu</span>
        <button class="btn btn-ghost btn-sm" data-drawer-close><i class="bi bi-x-lg"></i></button>
      </div>
      ${user ? `<a href="#/profile" class="card p-3 flex items-center gap-3 mb-4">
        <span class="w-10 h-10 rounded-full grid place-items-center text-white font-bold" style="${avatarStyle(user.name)}">${initials(user.name)}</span>
        <span><span class="block font-bold">${esc(user.name)}</span><span class="block text-xs text-muted capitalize">${esc(user.role)}</span></span></a>` : ""}
      <div class="grid gap-1">
        ${NAV.map((i) => `<a href="${i.href}" class="nav-link ${path === i.href ? "active" : ""}"><i class="bi ${i.icon} mr-2"></i>${i.label}</a>`).join("")}
        ${isAdmin() ? `<a href="#/admin" class="nav-link"><i class="bi bi-shield-lock mr-2"></i>Admin</a>` : ""}
        <a href="#/request/new" class="nav-link"><i class="bi bi-broadcast mr-2"></i>Emergency Request</a>
        <a href="#/become-donor" class="nav-link"><i class="bi bi-heart-pulse mr-2"></i>Become a Donor</a>
        <div class="divider my-2"></div>
        <button class="nav-link text-left" data-notif><i class="bi bi-bell mr-2"></i>Enable notifications</button>
        ${user ? `<button class="nav-link text-left text-brand" data-logout><i class="bi bi-box-arrow-right mr-2"></i>Logout</button>`
               : `<a href="#/login" class="nav-link"><i class="bi bi-person mr-2"></i>Login / Register</a>`}
      </div>
    </div>
  </div>`;

  // events
  host.querySelector("[data-theme]").onclick = cycleTheme;
  host.querySelector("[data-install]").onclick = promptInstall;
  const drawer = host.querySelector("[data-drawer]");
  host.querySelector("[data-menu]").onclick = () => drawer.classList.remove("hidden");
  host.querySelectorAll("[data-drawer-close]").forEach((b) => (b.onclick = () => drawer.classList.add("hidden")));
  host.querySelectorAll("#navbar [href^='#']").forEach((a) => a.addEventListener("click", () => drawer.classList.add("hidden")));
  host.querySelector("[data-notif]").onclick = enableNotifications;
  host.querySelector("[data-logout]")?.addEventListener("click", () => { logout(); location.hash = "#/"; });

  renderBottomNav(path);
}

function cycleTheme() {
  const order = ["auto", "light", "dark"];
  const cur = getPrefs().theme;
  setPref("theme", order[(order.indexOf(cur) + 1) % order.length]);
  renderNavbar();
}

function renderBottomNav(path) {
  const host = document.getElementById("bottomnav");
  const tabs = [
    { href: "#/", label: "Home", icon: "bi-house-door" },
    { href: "#/find-donor", label: "Donors", icon: "bi-people" },
    { href: "#/request/new", label: "Emergency", icon: "bi-broadcast", emergency: true },
    { href: "#/dashboard", label: "Stats", icon: "bi-graph-up" },
    { href: "#/profile", label: "Profile", icon: "bi-person" },
  ];
  host.innerHTML = tabs.map((t) => `
    <a href="${t.href}" class="${path === t.href ? "active" : ""} ${t.emergency ? "bn-emergency" : ""}">
      <i class="bi ${t.icon}"></i><span>${t.label}</span>
    </a>`).join("");
}

// keep navbar in sync with global state
bus.on("route:after", renderNavbar);
bus.on("user", renderNavbar);
bus.on("prefs", renderNavbar);
