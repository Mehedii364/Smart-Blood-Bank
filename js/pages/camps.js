/* =========================================================================
   Donation camps + volunteer module (register interest, volunteer signup,
   volunteer leaderboard).
   ========================================================================= */
import { db } from "../lib/db.js";
import { esc, fmtDate, toast, validPhoneBD, initials, avatarStyle, nf, modal } from "../lib/utils.js";
import { pageHeader, emptyState, locationSelects, wireLocationSelects } from "../lib/ui.js";

export function camps() {
  const list = db.all("camps").slice().sort((a, b) => new Date(a.date) - new Date(b.date));
  const upcoming = list.filter((c) => new Date(c.date) >= new Date(Date.now() - 864e5));
  const past = list.filter((c) => new Date(c.date) < new Date(Date.now() - 864e5));

  const campCard = (c) => {
    const pct = Math.min(100, Math.round((c.registered / c.target) * 100));
    const isPast = new Date(c.date) < new Date(Date.now() - 864e5);
    return `<div class="card card-hover p-6" data-aos="fade-up">
      <div class="flex items-start justify-between gap-3">
        <div>
          <span class="badge ${isPast ? "badge-slate" : "badge-green"}">${isPast ? "Completed" : "Upcoming"}</span>
          <h3 class="font-bold text-lg mt-2">${esc(c.title)}</h3>
        </div>
        <div class="text-center shrink-0 card px-3 py-2">
          <div class="text-xs text-muted">${fmtDate(c.date, { month: "short" })}</div>
          <div class="text-xl font-extrabold text-brand">${new Date(c.date).getDate()}</div>
        </div>
      </div>
      <div class="text-sm text-muted mt-3 space-y-1">
        <div><i class="bi bi-clock"></i> ${esc(c.time)}</div>
        <div><i class="bi bi-geo-alt"></i> ${esc(c.venue)}, ${esc(c.upazila)}</div>
        <div><i class="bi bi-people"></i> Organised by ${esc(c.organizer)}</div>
      </div>
      <div class="mt-4">
        <div class="flex justify-between text-xs text-muted mb-1"><span>${c.registered}/${c.target} registered</span><span>${pct}%</span></div>
        <div class="h-2 rounded-full bg-line overflow-hidden"><div class="h-full bg-brand rounded-full" style="width:${pct}%"></div></div>
      </div>
      ${!isPast ? `<button class="btn btn-primary btn-sm btn-block mt-4" data-join="${c.id}"><i class="bi bi-calendar-check"></i> Register to attend</button>` : ""}
    </div>`;
  };

  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Get involved", title: "Blood donation camps", subtitle: "Join an upcoming camp near you or volunteer to help organise one.",
      action: `<a href="#/volunteer" class="btn btn-ghost"><i class="bi bi-hand-thumbs-up"></i> Become a volunteer</a>` })}
    <h2 class="text-xl font-bold mb-4">Upcoming camps</h2>
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">${upcoming.length ? upcoming.map(campCard).join("") : emptyState("bi-calendar-x", "No upcoming camps", "Check back soon.")}</div>
    ${past.length ? `<h2 class="text-xl font-bold mt-12 mb-4">Past camps</h2><div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">${past.map(campCard).join("")}</div>` : ""}
  </div>`;

  return {
    html,
    mount() {
      document.querySelectorAll("[data-join]").forEach((b) => b.onclick = () => {
        const c = db.get("camps", b.dataset.join);
        db.update("camps", c.id, { registered: c.registered + 1 });
        toast(`Registered for "${c.title}". See you there!`, "success");
        b.disabled = true; b.innerHTML = `<i class="bi bi-check-lg"></i> Registered`;
      });
    },
  };
}

/* ---------- Volunteers + leaderboard ---------- */
export function volunteer() {
  const board = db.all("volunteers").slice().sort((a, b) => b.points - a.points);
  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Volunteers", title: "Volunteer leaderboard", subtitle: "Our volunteers organise camps, verify donors and coordinate emergencies. Join them!",
      action: `<button class="btn btn-primary" id="vol-signup"><i class="bi bi-plus-lg"></i> Sign up to volunteer</button>` })}
    <div class="card overflow-hidden" data-aos="fade-up">
      <table class="w-full text-sm">
        <thead class="bg-line/40 text-muted"><tr>
          <th class="text-left p-4">#</th><th class="text-left p-4">Volunteer</th>
          <th class="text-left p-4 hidden sm:table-cell">Role</th><th class="text-center p-4">Camps</th>
          <th class="text-center p-4 hidden sm:table-cell">Hours</th><th class="text-right p-4">Points</th>
        </tr></thead>
        <tbody id="vol-body">
          ${board.map((v, i) => `<tr class="border-t border-line">
            <td class="p-4 font-extrabold ${i < 3 ? "text-amber-500" : "text-muted"}">${i + 1}</td>
            <td class="p-4"><div class="flex items-center gap-3"><span class="w-9 h-9 rounded-full grid place-items-center text-white font-bold" style="${avatarStyle(v.name)}">${initials(v.name)}</span><div><div class="font-semibold">${esc(v.name)}</div><div class="text-xs text-muted">${esc(v.upazila)}</div></div></div></td>
            <td class="p-4 hidden sm:table-cell text-muted">${esc(v.role)}</td>
            <td class="p-4 text-center">${v.camps}</td>
            <td class="p-4 text-center hidden sm:table-cell">${v.hours}</td>
            <td class="p-4 text-right"><span class="badge badge-blood">${nf(v.points)}</span></td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div>
  </div>`;

  return {
    html,
    mount() {
      document.getElementById("vol-signup").onclick = () => {
        const { overlay, close } = modal({
          title: "Become a volunteer",
          body: `<div class="space-y-3">
            <div class="field"><label class="label">Full name *</label><input class="input" id="v-name"/></div>
            <div class="field"><label class="label">Phone *</label><input class="input" id="v-phone" placeholder="01XXXXXXXXX"/></div>
            ${locationSelects({ prefix: "vol" })}
          </div>`,
          footer: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Join</button>`,
        });
        wireLocationSelects("vol");
        overlay.querySelector("[data-ok]").onclick = () => {
          const name = overlay.querySelector("#v-name").value.trim();
          const phone = overlay.querySelector("#v-phone").value.trim();
          if (!name || !validPhoneBD(phone)) return toast("Enter name and valid phone.", "warn");
          db.add("volunteers", { name, phone, district: document.getElementById("vol-district").value || "Gaibandha", upazila: document.getElementById("vol-upazila").value || "", camps: 0, hours: 0, points: 0, role: "Volunteer" });
          toast("Welcome aboard! Thank you for volunteering.", "success");
          close(); location.reload();
        };
      };
    },
  };
}
