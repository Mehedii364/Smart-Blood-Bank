/* =========================================================================
   User profile & settings. Shows the signed-in user, their linked donor record
   (if any), their requests, and app settings (theme, accessibility, data reset).
   ========================================================================= */
import { db, resetData } from "../lib/db.js";
import { getUser, getPrefs, setPref } from "../lib/store.js";
import { logout } from "../lib/auth.js";
import { esc, initials, avatarStyle, toast, confirmDialog } from "../lib/utils.js";
import { pageHeader, emptyState } from "../lib/ui.js";
import { enableNotifications } from "../lib/pwa.js";
import { requestCard } from "../components/cards.js";

export function profile() {
  const user = getUser();
  if (!user) {
    return { html: `<div class="container-app section">${emptyState("bi-person-lock", "You're not signed in", "Log in to view your profile, donor card and requests.", `<a href="#/login" class="btn btn-primary">Log in</a> <a href="#/register" class="btn btn-ghost">Register</a>`)}</div>` };
  }
  const donor = user.donorId ? db.get("donors", user.donorId) : db.all("donors").find((d) => d.email && d.email === user.email);
  const myReq = db.all("requests").filter((r) => r.contact && user.phone && r.contact.replace(/\D/g, "").includes(user.phone.replace(/\D/g, "").slice(-7)));
  const prefs = getPrefs();

  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Account", title: "My profile" })}
    <div class="grid lg:grid-cols-3 gap-6">
      <div class="space-y-6">
        <div class="card p-6 text-center" data-aos="fade-up">
          <span class="w-24 h-24 mx-auto rounded-2xl grid place-items-center text-white text-3xl font-extrabold" style="${avatarStyle(user.name)}">${initials(user.name)}</span>
          <h2 class="text-xl font-extrabold mt-4">${esc(user.name)}</h2>
          <p class="text-muted text-sm">${esc(user.email)}</p>
          <span class="badge badge-blood mt-2 capitalize">${esc(user.role)}</span>
          <div class="grid gap-2 mt-5">
            ${donor ? `<a href="#/donor/${donor.id}" class="btn btn-primary btn-sm"><i class="bi bi-card-heading"></i> My donor card</a>` : `<a href="#/become-donor" class="btn btn-primary btn-sm"><i class="bi bi-heart-pulse"></i> Become a donor</a>`}
            ${user.role === "admin" ? `<a href="#/admin" class="btn btn-ghost btn-sm"><i class="bi bi-shield-lock"></i> Admin panel</a>` : ""}
            <button class="btn btn-ghost btn-sm text-brand" id="logout"><i class="bi bi-box-arrow-right"></i> Log out</button>
          </div>
        </div>

        <div class="card p-6" data-aos="fade-up">
          <h3 class="font-bold mb-4">Settings</h3>
          <div class="space-y-3 text-sm">
            <div class="field"><label class="label">Theme</label>
              <select class="select" id="set-theme">
                <option value="auto" ${prefs.theme === "auto" ? "selected" : ""}>Automatic</option>
                <option value="light" ${prefs.theme === "light" ? "selected" : ""}>Light</option>
                <option value="dark" ${prefs.theme === "dark" ? "selected" : ""}>Dark</option>
              </select></div>
            <label class="flex items-center justify-between"><span>High contrast</span><input type="checkbox" id="set-hc" class="w-4 h-4 accent-rose-600" ${prefs.highContrast ? "checked" : ""}/></label>
            <label class="flex items-center justify-between"><span>Large fonts</span><input type="checkbox" id="set-lg" class="w-4 h-4 accent-rose-600" ${prefs.largeFont ? "checked" : ""}/></label>
            <button class="btn btn-ghost btn-sm btn-block" id="set-notif"><i class="bi bi-bell"></i> ${prefs.notifications ? "Notifications on" : "Enable notifications"}</button>
            <button class="btn btn-ghost btn-sm btn-block text-brand" id="set-reset"><i class="bi bi-arrow-counterclockwise"></i> Reset demo data</button>
          </div>
        </div>
      </div>

      <div class="lg:col-span-2 space-y-6">
        ${donor ? donorSummary(donor) : `<div class="card p-6" data-aos="fade-up">${emptyState("bi-droplet", "No donor profile yet", "Register as a donor to get your digital ID, QR code and certificate.", `<a href="#/become-donor" class="btn btn-primary">Become a donor</a>`)}</div>`}
        <div class="card p-6" data-aos="fade-up">
          <h3 class="font-bold mb-4">My blood requests</h3>
          ${myReq.length ? `<div class="grid sm:grid-cols-2 gap-4">${myReq.map(requestCard).join("")}</div>` : `<p class="text-muted text-sm">You haven't created any requests yet. <a href="#/request/new" class="text-brand">Create one</a>.</p>`}
        </div>
      </div>
    </div>
  </div>`;

  return {
    html,
    mount() {
      document.getElementById("logout").onclick = () => { logout(); toast("Logged out.", "info"); location.hash = "#/"; };
      document.getElementById("set-theme").onchange = (e) => setPref("theme", e.target.value);
      document.getElementById("set-hc").onchange = (e) => setPref("highContrast", e.target.checked);
      document.getElementById("set-lg").onchange = (e) => setPref("largeFont", e.target.checked);
      document.getElementById("set-notif").onclick = enableNotifications;
      document.getElementById("set-reset").onclick = async () => {
        if (await confirmDialog("Reset all local data back to the seed demo data? This cannot be undone.", { okText: "Reset", danger: true })) {
          resetData(); toast("Demo data reset.", "success"); location.reload();
        }
      };
    },
  };
}

function donorSummary(d) {
  return `<div class="card p-6" data-aos="fade-up">
    <div class="flex items-center justify-between mb-4"><h3 class="font-bold">My donor profile</h3><a href="#/donor/${d.id}" class="text-sm text-brand">Open card <i class="bi bi-arrow-right"></i></a></div>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
      <div><div class="text-2xl font-extrabold text-brand">${esc(d.group)}</div><div class="text-xs text-muted">Group</div></div>
      <div><div class="text-2xl font-extrabold">${d.donations}</div><div class="text-xs text-muted">Donations</div></div>
      <div><div class="text-2xl font-extrabold">${d.rating}</div><div class="text-xs text-muted">Rating</div></div>
      <div><div class="text-2xl font-extrabold ${d.available ? "text-emerald-500" : "text-muted"}">${d.available ? "Yes" : "No"}</div><div class="text-xs text-muted">Available</div></div>
    </div>
  </div>`;
}
