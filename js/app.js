/* =========================================================================
   App bootstrap — seeds data, applies theme, registers routes, mounts shell
   components, wires PWA features and hides the splash screen.
   ========================================================================= */
import { seedIfEmpty } from "./lib/db.js";
import { applyTheme, bus } from "./lib/store.js";
import { ensureAdmin } from "./lib/auth.js";
import { route, setNotFound, startRouter } from "./lib/router.js";
import { registerSW, setupInstall, setupConnectivity } from "./lib/pwa.js";
import { renderNavbar } from "./components/navbar.js";
import { renderFooter } from "./components/footer.js";
import { emptyState, reveal } from "./lib/ui.js";

import { home } from "./pages/home.js";
import { findBlood, findDonor } from "./pages/find.js";
import { donorDetail, verifyDonor, becomeDonor } from "./pages/donor.js";
import { requestList, requestNew, requestDetail } from "./pages/request.js";
import { hospitals } from "./pages/hospitals.js";
import { camps, volunteer } from "./pages/camps.js";
import { news, newsDetail, tips, about, contact, notifications } from "./pages/content.js";
import { dashboard } from "./pages/dashboard.js";
import { tools } from "./pages/tools.js";
import { admin } from "./pages/admin.js";
import { loginPage, registerPage } from "./pages/auth.js";
import { profile } from "./pages/profile.js";

/* ---- 1. data + theme ---- */
seedIfEmpty();
ensureAdmin();
applyTheme();

/* ---- 2. routes ---- */
route("/", home);
route("/find-blood", findBlood);
route("/find-donor", findDonor);
route("/donor/:id", donorDetail);
route("/verify/:id", verifyDonor);
route("/become-donor", becomeDonor);
route("/requests", requestList);
route("/request/new", requestNew);
route("/request/:id", requestDetail);
route("/hospitals", hospitals);
route("/camps", camps);
route("/volunteer", volunteer);
route("/news", news);
route("/news/:id", newsDetail);
route("/tips", tips);
route("/about", about);
route("/contact", contact);
route("/notifications", notifications);
route("/dashboard", dashboard);
route("/tools", tools);
route("/admin", admin);
route("/login", loginPage);
route("/register", registerPage);
route("/profile", profile);

setNotFound(() => `<div class="container-app section">${emptyState("bi-compass", "Page not found", "The page you’re looking for doesn’t exist.", `<a href="#/" class="btn btn-primary">Go home</a>`)}</div>`);

/* ---- 3. shell ---- */
renderNavbar();
renderFooter();

/* refresh + guarantee-reveal AOS animations after each navigation */
bus.on("route:after", () => { if (typeof AOS !== "undefined") AOS.refresh(); reveal(document.getElementById("main")); });

/* ---- 4. PWA ---- */
registerSW();
setupInstall();
setupConnectivity();

/* ---- 5. start ---- */
startRouter();

/* ---- 6. boot animations + splash ---- */
window.addEventListener("load", () => {
  if (typeof AOS !== "undefined") AOS.init({ duration: 600, once: true, offset: 40, disable: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
  const splash = document.getElementById("splash");
  setTimeout(() => splash?.classList.add("hidden"), 600);
});
/* fallback: ensure splash never blocks the app */
setTimeout(() => document.getElementById("splash")?.classList.add("hidden"), 2500);
