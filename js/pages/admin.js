/* =========================================================================
   Admin panel — dashboard + CRUD management for donors, requests, hospitals,
   volunteers and camps, plus announcements and an audit log. Access is
   restricted to users with the "admin" role.
   ========================================================================= */
import { db, stats } from "../lib/db.js";
import { isAdmin } from "../lib/auth.js";
import { esc, fmtDate, timeAgo, toast, confirmDialog, modal, downloadCSV } from "../lib/utils.js";
import { pageHeader, emptyState, reveal } from "../lib/ui.js";
import { notify } from "../lib/pwa.js";

const TABS = [
  ["overview", "bi-speedometer2", "Overview"],
  ["donors", "bi-people", "Donors"],
  ["requests", "bi-clipboard-pulse", "Requests"],
  ["hospitals", "bi-hospital", "Hospitals"],
  ["volunteers", "bi-hand-thumbs-up", "Volunteers"],
  ["camps", "bi-calendar-event", "Camps"],
  ["announce", "bi-megaphone", "Announce"],
  ["audit", "bi-list-check", "Audit log"],
];

export function admin() {
  if (!isAdmin()) {
    return { html: `<div class="container-app section">${emptyState("bi-shield-lock", "Admin access required", "Log in with an admin account to manage the platform.", `<a href="#/login" class="btn btn-primary">Admin login</a>`)}<p class="text-center text-xs text-muted">Demo: admin@blood.bd / admin1234</p></div>` };
  }
  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Control center", title: "Admin panel", subtitle: "Manage every part of the platform." })}
    <div class="flex flex-wrap gap-2 mb-6" id="adm-tabs">
      ${TABS.map(([k, i, l], idx) => `<button class="chip ${idx === 0 ? "active" : ""}" data-tab="${k}"><i class="bi ${i}"></i> ${l}</button>`).join("")}
    </div>
    <div id="adm-panel"></div>
  </div>`;

  return {
    html,
    mount() {
      const panel = document.getElementById("adm-panel");
      const render = (key) => {
        document.querySelectorAll("#adm-tabs .chip").forEach((c) => c.classList.toggle("active", c.dataset.tab === key));
        ({ overview, donors, requests, hospitals, volunteers, camps, announce, audit }[key])(panel);
        reveal(panel);
      };
      document.querySelectorAll("#adm-tabs .chip").forEach((c) => c.onclick = () => render(c.dataset.tab));
      render("overview");
    },
  };
}

/* ---- Overview ---- */
function overview(panel) {
  const s = stats();
  const cards = [
    ["bi-people-fill", "Donors", s.totalDonors], ["bi-check-circle-fill", "Available", s.availableDonors],
    ["bi-clipboard-pulse", "Open requests", s.openRequests], ["bi-broadcast", "Critical", s.emergencyRequests],
    ["bi-hand-thumbs-up-fill", "Volunteers", s.volunteerCount], ["bi-hospital-fill", "Hospitals", db.all("hospitals").length],
  ];
  panel.innerHTML = `
    <div class="grid grid-cols-2 lg:grid-cols-3 gap-4">
      ${cards.map(([i, l, v]) => `<div class="card p-5" data-aos="zoom-in"><div class="w-11 h-11 rounded-xl grid place-items-center text-xl bg-brand/10 text-brand"><i class="bi ${i}"></i></div><div class="stat-num mt-3">${v}</div><div class="text-sm text-muted">${l}</div></div>`).join("")}
    </div>
    <div class="card p-6 mt-6"><h3 class="font-bold mb-4">Recent activity</h3><div class="space-y-2 text-sm">${db.all("audit").slice(0, 8).map((a) => `<div class="flex items-center gap-2 text-muted"><span class="badge ${a.action === "delete" ? "badge-blood" : a.action === "create" ? "badge-green" : "badge-slate"}">${a.action}</span> ${esc(a.collection)} <span class="text-xs">• ${timeAgo(a.at)} by ${esc(a.actor)}</span></div>`).join("") || "No activity yet."}</div></div>`;
}

/* ---- generic table renderer ---- */
function table(panel, { title, col, columns, rows, onEdit, addLabel, onAdd }) {
  panel.innerHTML = `
    <div class="flex items-center justify-between mb-4">
      <h3 class="font-bold">${title} <span class="text-muted font-normal">(${rows.length})</span></h3>
      <div class="flex gap-2">
        <button class="btn btn-ghost btn-sm" data-export><i class="bi bi-filetype-csv"></i> Export</button>
        ${onAdd ? `<button class="btn btn-primary btn-sm" data-add><i class="bi bi-plus-lg"></i> ${addLabel}</button>` : ""}
      </div>
    </div>
    <div class="card overflow-x-auto" data-aos="fade-up">
      <table class="w-full text-sm min-w-[640px]">
        <thead class="bg-line/40 text-muted"><tr>${columns.map((c) => `<th class="text-left p-3">${c.label}</th>`).join("")}<th class="p-3 text-right">Actions</th></tr></thead>
        <tbody>${rows.length ? rows.map((r) => `<tr class="border-t border-line">
          ${columns.map((c) => `<td class="p-3">${c.render ? c.render(r) : esc(r[c.key] ?? "")}</td>`).join("")}
          <td class="p-3 text-right whitespace-nowrap">
            ${onEdit ? `<button class="btn btn-ghost btn-sm" data-edit="${r.id}"><i class="bi bi-pencil"></i></button>` : ""}
            <button class="btn btn-ghost btn-sm text-brand" data-del="${r.id}"><i class="bi bi-trash"></i></button>
          </td></tr>`).join("") : `<tr><td colspan="${columns.length + 1}" class="p-8 text-center text-muted">No records.</td></tr>`}
        </tbody>
      </table>
    </div>`;
  panel.querySelector("[data-export]").onclick = () => downloadCSV(`${col}.csv`, rows, columns.filter((c) => c.key).map((c) => ({ label: c.label, key: c.key })));
  panel.querySelector("[data-add]")?.addEventListener("click", onAdd);
  panel.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => onEdit(db.get(col, b.dataset.edit)));
  panel.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
    if (await confirmDialog("Delete this record permanently?", { okText: "Delete", danger: true })) {
      db.remove(col, b.dataset.del); toast("Deleted.", "success"); b.closest("tr").remove();
    }
  });
}

/* ---- Donors ---- */
function donors(panel) {
  const render = () => table(panel, {
    title: "Donors", col: "donors", addLabel: "Add donor", onAdd: () => editDonor(null, render),
    columns: [
      { label: "Name", key: "name", render: (d) => `${esc(d.name)} ${d.verified ? `<i class="bi bi-patch-check-fill text-sky-500"></i>` : ""}` },
      { label: "Group", key: "group", render: (d) => `<span class="badge badge-blood">${esc(d.group)}</span>` },
      { label: "Phone", key: "phone" }, { label: "Upazila", key: "upazila" },
      { label: "Available", key: "available", render: (d) => d.available ? `<span class="badge badge-green">Yes</span>` : `<span class="badge badge-slate">No</span>` },
      { label: "Donations", key: "donations" },
    ],
    rows: db.all("donors"), onEdit: (d) => editDonor(d, render),
  });
  render();
}
function editDonor(d, after) {
  const isNew = !d; d = d || { name: "", group: "O+", phone: "", upazila: "", district: "Gaibandha", division: "Rangpur", available: true, verified: false, donations: 0, rating: 5, gender: "Male", age: 25, weight: 60, badges: [], role: "donor", createdAt: new Date().toISOString(), bio: "Voluntary blood donor." };
  const { overlay, close } = modal({
    title: isNew ? "Add donor" : "Edit donor",
    body: `<div class="grid sm:grid-cols-2 gap-3">
      <div class="field"><label class="label">Name</label><input class="input" id="d-name" value="${esc(d.name)}"/></div>
      <div class="field"><label class="label">Group</label><input class="input" id="d-group" value="${esc(d.group)}"/></div>
      <div class="field"><label class="label">Phone</label><input class="input" id="d-phone" value="${esc(d.phone)}"/></div>
      <div class="field"><label class="label">Upazila</label><input class="input" id="d-upazila" value="${esc(d.upazila)}"/></div>
      <div class="field"><label class="label">Donations</label><input class="input" id="d-don" type="number" value="${d.donations}"/></div>
      <div class="field"><label class="label">Available</label><select class="select" id="d-avail"><option value="true" ${d.available ? "selected" : ""}>Yes</option><option value="false" ${!d.available ? "selected" : ""}>No</option></select></div>
      <label class="flex items-center gap-2 text-sm"><input type="checkbox" id="d-verified" class="w-4 h-4 accent-rose-600" ${d.verified ? "checked" : ""}/> Verified</label>
    </div>`,
    footer: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-save>Save</button>`,
  });
  overlay.querySelector("[data-save]").onclick = () => {
    const patch = {
      name: overlay.querySelector("#d-name").value.trim(), group: overlay.querySelector("#d-group").value.trim(),
      phone: overlay.querySelector("#d-phone").value.trim(), upazila: overlay.querySelector("#d-upazila").value.trim(),
      donations: Number(overlay.querySelector("#d-don").value) || 0, available: overlay.querySelector("#d-avail").value === "true",
      verified: overlay.querySelector("#d-verified").checked,
    };
    if (!patch.name) return toast("Name required.", "warn");
    if (isNew) db.add("donors", { ...d, ...patch }); else db.update("donors", d.id, patch);
    toast("Saved.", "success"); close(); after();
  };
}

/* ---- Requests ---- */
function requests(panel) {
  const render = () => table(panel, {
    title: "Blood requests", col: "requests",
    columns: [
      { label: "Patient", key: "patient" },
      { label: "Group", key: "group", render: (r) => `<span class="badge badge-blood">${esc(r.group)}</span>` },
      { label: "Units", key: "units" }, { label: "Hospital", key: "hospital" }, { label: "Urgency", key: "urgency" },
      { label: "Status", key: "status", render: (r) => statusSelect(r) },
    ],
    rows: db.all("requests"),
  });
  render();
  panel.addEventListener("change", (e) => {
    if (e.target.matches("[data-status-for]")) {
      const id = e.target.dataset.statusFor; const status = e.target.value;
      const r = db.get("requests", id);
      const timeline = [...r.timeline, { t: new Date().toISOString(), label: `Status → ${status}` }];
      db.update("requests", id, { status, timeline });
      toast("Status updated.", "success");
    }
  });
}
function statusSelect(r) {
  return `<select class="select !py-1 !px-2 text-xs" data-status-for="${r.id}">${["open", "in-progress", "fulfilled", "cancelled"].map((s) => `<option ${r.status === s ? "selected" : ""}>${s}</option>`).join("")}</select>`;
}

/* ---- Hospitals ---- */
function hospitals(panel) {
  const render = () => table(panel, {
    title: "Hospitals", col: "hospitals", addLabel: "Add hospital", onAdd: () => editHospital(null, render),
    columns: [{ label: "Name", key: "name" }, { label: "Type", key: "type" }, { label: "Upazila", key: "upazila" }, { label: "Phone", key: "phone" }, { label: "Beds", key: "beds" }],
    rows: db.all("hospitals"), onEdit: (h) => editHospital(h, render),
  });
  render();
}
function editHospital(h, after) {
  const isNew = !h; h = h || { name: "", type: "Government", district: "Gaibandha", upazila: "", address: "", phone: "", beds: 50, lat: 25.32, lng: 89.52, bloodBank: false, ambulance: false };
  const { overlay, close } = modal({
    title: isNew ? "Add hospital" : "Edit hospital",
    body: `<div class="grid sm:grid-cols-2 gap-3">
      <div class="field sm:col-span-2"><label class="label">Name</label><input class="input" id="h-name" value="${esc(h.name)}"/></div>
      <div class="field"><label class="label">Type</label><select class="select" id="h-type"><option ${h.type === "Government" ? "selected" : ""}>Government</option><option ${h.type === "Private" ? "selected" : ""}>Private</option></select></div>
      <div class="field"><label class="label">Upazila</label><input class="input" id="h-upazila" value="${esc(h.upazila)}"/></div>
      <div class="field sm:col-span-2"><label class="label">Address</label><input class="input" id="h-address" value="${esc(h.address)}"/></div>
      <div class="field"><label class="label">Phone</label><input class="input" id="h-phone" value="${esc(h.phone)}"/></div>
      <div class="field"><label class="label">Beds</label><input class="input" id="h-beds" type="number" value="${h.beds}"/></div>
      <label class="flex items-center gap-2 text-sm"><input type="checkbox" id="h-bb" class="w-4 h-4 accent-rose-600" ${h.bloodBank ? "checked" : ""}/> Blood bank</label>
      <label class="flex items-center gap-2 text-sm"><input type="checkbox" id="h-amb" class="w-4 h-4 accent-rose-600" ${h.ambulance ? "checked" : ""}/> Ambulance</label>
    </div>`,
    footer: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-save>Save</button>`,
  });
  overlay.querySelector("[data-save]").onclick = () => {
    const patch = {
      name: overlay.querySelector("#h-name").value.trim(), type: overlay.querySelector("#h-type").value,
      upazila: overlay.querySelector("#h-upazila").value.trim(), address: overlay.querySelector("#h-address").value.trim(),
      phone: overlay.querySelector("#h-phone").value.trim(), beds: Number(overlay.querySelector("#h-beds").value) || 0,
      bloodBank: overlay.querySelector("#h-bb").checked, ambulance: overlay.querySelector("#h-amb").checked,
    };
    if (!patch.name) return toast("Name required.", "warn");
    if (isNew) db.add("hospitals", { ...h, ...patch }); else db.update("hospitals", h.id, patch);
    toast("Saved.", "success"); close(); after();
  };
}

/* ---- Volunteers ---- */
function volunteers(panel) {
  const render = () => table(panel, {
    title: "Volunteers", col: "volunteers",
    columns: [{ label: "Name", key: "name" }, { label: "Role", key: "role" }, { label: "Upazila", key: "upazila" }, { label: "Camps", key: "camps" }, { label: "Points", key: "points" }],
    rows: db.all("volunteers"),
  });
  render();
}

/* ---- Camps ---- */
function camps(panel) {
  const render = () => table(panel, {
    title: "Camps", col: "camps", addLabel: "Add camp", onAdd: () => editCamp(null, render),
    columns: [{ label: "Title", key: "title" }, { label: "Date", key: "date", render: (c) => fmtDate(c.date) }, { label: "Venue", key: "venue" }, { label: "Registered", key: "registered" }, { label: "Target", key: "target" }],
    rows: db.all("camps"), onEdit: (c) => editCamp(c, render),
  });
  render();
}
function editCamp(c, after) {
  const isNew = !c; c = c || { title: "", date: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), time: "9:00 AM – 4:00 PM", venue: "", district: "Gaibandha", upazila: "", organizer: "District Blood Bank", target: 100, registered: 0 };
  const { overlay, close } = modal({
    title: isNew ? "Add camp" : "Edit camp",
    body: `<div class="grid sm:grid-cols-2 gap-3">
      <div class="field sm:col-span-2"><label class="label">Title</label><input class="input" id="c-title" value="${esc(c.title)}"/></div>
      <div class="field"><label class="label">Date</label><input class="input" id="c-date" type="date" value="${(c.date || "").slice(0, 10)}"/></div>
      <div class="field"><label class="label">Time</label><input class="input" id="c-time" value="${esc(c.time)}"/></div>
      <div class="field sm:col-span-2"><label class="label">Venue</label><input class="input" id="c-venue" value="${esc(c.venue)}"/></div>
      <div class="field"><label class="label">Upazila</label><input class="input" id="c-upazila" value="${esc(c.upazila)}"/></div>
      <div class="field"><label class="label">Target</label><input class="input" id="c-target" type="number" value="${c.target}"/></div>
    </div>`,
    footer: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-save>Save</button>`,
  });
  overlay.querySelector("[data-save]").onclick = () => {
    const patch = {
      title: overlay.querySelector("#c-title").value.trim(), date: new Date(overlay.querySelector("#c-date").value).toISOString(),
      time: overlay.querySelector("#c-time").value.trim(), venue: overlay.querySelector("#c-venue").value.trim(),
      upazila: overlay.querySelector("#c-upazila").value.trim(), target: Number(overlay.querySelector("#c-target").value) || 0,
    };
    if (!patch.title) return toast("Title required.", "warn");
    if (isNew) db.add("camps", { ...c, ...patch }); else db.update("camps", c.id, patch);
    toast("Saved.", "success"); close(); after();
  };
}

/* ---- Announce ---- */
function announce(panel) {
  panel.innerHTML = `
    <div class="card p-6 max-w-2xl" data-aos="fade-up">
      <h3 class="font-bold mb-4">Send an announcement</h3>
      <div class="space-y-3">
        <div class="field"><label class="label">Title</label><input class="input" id="an-title" placeholder="e.g. Urgent O- needed"/></div>
        <div class="field"><label class="label">Message</label><textarea class="textarea" id="an-body" rows="3"></textarea></div>
        <button class="btn btn-primary" id="an-send"><i class="bi bi-megaphone"></i> Publish to notifications</button>
      </div>
    </div>`;
  panel.querySelector("#an-send").onclick = () => {
    const title = panel.querySelector("#an-title").value.trim();
    const body = panel.querySelector("#an-body").value.trim();
    if (!title || !body) return toast("Enter a title and message.", "warn");
    db.add("notifications", { title, body, time: new Date().toISOString(), read: false, icon: "bi-megaphone" });
    notify(title, body);
    toast("Announcement published.", "success");
    panel.querySelector("#an-title").value = ""; panel.querySelector("#an-body").value = "";
  };
}

/* ---- Audit ---- */
function audit(panel) {
  const logs = db.all("audit");
  panel.innerHTML = `
    <div class="card overflow-x-auto" data-aos="fade-up">
      <table class="w-full text-sm min-w-[560px]">
        <thead class="bg-line/40 text-muted"><tr><th class="text-left p-3">Action</th><th class="text-left p-3">Collection</th><th class="text-left p-3">Doc</th><th class="text-left p-3">Actor</th><th class="text-left p-3">When</th></tr></thead>
        <tbody>${logs.length ? logs.map((a) => `<tr class="border-t border-line"><td class="p-3"><span class="badge ${a.action === "delete" ? "badge-blood" : a.action === "create" ? "badge-green" : "badge-slate"}">${a.action}</span></td><td class="p-3">${esc(a.collection)}</td><td class="p-3 text-xs">${esc(a.docId)}</td><td class="p-3">${esc(a.actor)}</td><td class="p-3 text-muted">${timeAgo(a.at)}</td></tr>`).join("") : `<tr><td colspan="5" class="p-8 text-center text-muted">No audit entries.</td></tr>`}</tbody>
      </table>
    </div>`;
}
