/* =========================================================================
   Blood request module: browse requests, create an emergency request
   (broadcast to matching donors), view a request with status timeline and
   accept/respond to it.
   ========================================================================= */
import { db } from "../lib/db.js";
import { BLOOD_GROUPS, CAN_DONATE_TO } from "../data/blood.js";
import { esc, fmtDate, timeAgo, toast, shareOrCopy, whatsappShare, validPhoneBD, modal } from "../lib/utils.js";
import { pageHeader, emptyState, locationSelects, wireLocationSelects, reveal } from "../lib/ui.js";
import { requestCard } from "../components/cards.js";
import { notify, requestSync } from "../lib/pwa.js";
import { queue } from "../lib/db.js";

const URGENCY = ["Critical", "Urgent", "Normal"];

/* ---------- List ---------- */
export function requestList({ query }) {
  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Blood Requests", title: "Active blood requests", subtitle: "Browse current requests and respond to those you can help with.",
      action: `<a href="#/request/new" class="btn btn-primary"><i class="bi bi-broadcast"></i> New request</a>` })}
    <div class="flex flex-wrap gap-2 mb-6" id="req-filters">
      <button class="chip active" data-status="">All</button>
      <button class="chip" data-status="open">Open</button>
      <button class="chip" data-status="in-progress">In progress</button>
      <button class="chip" data-status="fulfilled">Fulfilled</button>
      <span class="flex-1"></span>
      <select class="select max-w-[140px]" id="req-group"><option value="">All groups</option>${BLOOD_GROUPS.map((g) => `<option ${query.group === g ? "selected" : ""}>${g}</option>`).join("")}</select>
    </div>
    <div id="req-results"></div>
  </div>`;
  return {
    html,
    mount() {
      let status = query.status || "";
      const apply = () => {
        const group = document.getElementById("req-group").value;
        let list = db.all("requests").slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        if (status) list = list.filter((r) => r.status === status);
        if (group) list = list.filter((r) => r.group === group);
        document.getElementById("req-results").innerHTML = list.length
          ? `<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${list.map(requestCard).join("")}</div>`
          : emptyState("bi-clipboard-x", "No requests found", "There are no requests matching this filter right now.");
        reveal(document.getElementById("req-results"));
      };
      document.querySelectorAll("#req-filters .chip").forEach((c) => c.onclick = () => {
        document.querySelectorAll("#req-filters .chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active"); status = c.dataset.status; apply();
      });
      document.getElementById("req-group").onchange = apply;
      apply();
    },
  };
}

/* ---------- Create ---------- */
export function requestNew() {
  const html = `
  <div class="container-app section max-w-3xl">
    ${pageHeader({ eyebrow: "Emergency", title: "Create a blood request", subtitle: "We instantly broadcast your request to matching, available donors nearby." })}
    <form id="req-form" class="card p-6 space-y-5" novalidate data-aos="fade-up">
      <div class="grid sm:grid-cols-2 gap-3">
        <div class="field"><label class="label">Patient name *</label><input class="input" name="patient" required placeholder="Patient's name" /></div>
        <div class="field"><label class="label">Contact number *</label><input class="input" name="contact" required placeholder="01XXXXXXXXX" /></div>
        <div class="field"><label class="label">Blood group *</label><select class="select" name="group" required><option value="">Select</option>${BLOOD_GROUPS.map((g) => `<option>${g}</option>`).join("")}</select></div>
        <div class="field"><label class="label">Units required *</label><input class="input" name="units" type="number" min="1" max="20" value="1" required /></div>
        <div class="field"><label class="label">Urgency *</label><select class="select" name="urgency" required>${URGENCY.map((u) => `<option>${u}</option>`).join("")}</select></div>
        <div class="field"><label class="label">Needed by *</label><input class="input" name="neededBy" type="datetime-local" required /></div>
      </div>
      <div class="field"><label class="label">Hospital / location *</label><input class="input" name="hospital" required placeholder="Hospital name" /></div>
      ${locationSelects({ prefix: "req", required: true })}
      <div class="field"><label class="label">Reason / notes</label><textarea class="textarea" name="reason" rows="2" placeholder="e.g. Road accident, surgery, childbirth…"></textarea></div>
      <div class="card bg-brand/5 p-3 text-sm text-muted flex items-start gap-2"><i class="bi bi-info-circle text-brand mt-0.5"></i> Matching donors with compatible blood groups will be notified. Please keep your phone reachable.</div>
      <button class="btn btn-primary btn-block"><i class="bi bi-broadcast"></i> Broadcast request</button>
    </form>
  </div>`;
  return {
    html,
    mount() {
      wireLocationSelects("req");
      const form = document.getElementById("req-form");
      // default needed-by = +6h
      form.neededBy.value = new Date(Date.now() + 6 * 36e5 - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
      form.onsubmit = (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(form));
        if (!fd.patient?.trim()) return toast("Enter patient name.", "warn");
        if (!validPhoneBD(fd.contact)) return toast("Enter a valid BD phone number.", "warn");
        if (!fd.group) return toast("Select a blood group.", "warn");
        const dis = document.getElementById("req-district").value;
        if (!dis) return toast("Select district.", "warn");

        const now = new Date().toISOString();
        const rec = {
          patient: fd.patient.trim(), contact: fd.contact.trim(), group: fd.group,
          units: Number(fd.units) || 1, urgency: fd.urgency, hospital: fd.hospital.trim(),
          division: document.getElementById("req-division").value,
          district: dis, upazila: document.getElementById("req-upazila").value || "",
          reason: fd.reason?.trim() || "Not specified",
          neededBy: fd.neededBy ? new Date(fd.neededBy).toISOString() : now,
          status: "open", accepted: [], createdAt: now,
          timeline: [{ t: now, label: "Request created" }],
        };
        const saved = db.add("requests", rec);
        // notify compatible donors (local broadcast simulation)
        const compatible = new Set(); Object.entries(CAN_DONATE_TO).forEach(([dg, tos]) => { if (tos.includes(rec.group)) compatible.add(dg); });
        const matches = db.where("donors", (d) => d.available && compatible.has(d.group) && d.district === rec.district).length;
        db.add("notifications", { title: `Emergency: ${rec.group} blood needed`, body: `${rec.units} unit(s) for ${rec.patient} at ${rec.hospital}.`, time: now, read: false, icon: "bi-broadcast" });
        if (!navigator.onLine) { queue.enqueue({ type: "create-request", id: saved.id }); requestSync(); }
        notify(`Emergency: ${rec.group} blood needed`, `${rec.units} unit(s) at ${rec.hospital}`);
        toast(`Request broadcast to ${matches} matching donor(s) in ${rec.district}.`, "success", 4200);
        location.hash = "#/request/" + saved.id;
      };
    },
  };
}

/* ---------- Detail ---------- */
export function requestDetail({ params }) {
  const r = db.get("requests", params.id);
  if (!r) return { html: `<div class="container-app section">${emptyState("bi-clipboard-x", "Request not found", "", `<a href='#/requests' class='btn btn-primary'>All requests</a>`)}</div>` };
  const compatible = new Set(); Object.entries(CAN_DONATE_TO).forEach(([dg, tos]) => { if (tos.includes(r.group)) compatible.add(dg); });
  const nearby = db.where("donors", (d) => d.available && compatible.has(d.group) && d.district === r.district).slice(0, 6);
  const shareUrl = `${location.origin}${location.pathname}#/request/${r.id}`;
  const shareText = `URGENT: ${r.units} unit(s) of ${r.group} blood needed for ${r.patient} at ${r.hospital}, ${r.district}. Contact ${r.contact}.`;

  const html = `
  <div class="container-app section">
    <a href="#/requests" class="text-sm text-muted hover:text-brand"><i class="bi bi-arrow-left"></i> All requests</a>
    <div class="grid lg:grid-cols-3 gap-6 mt-4">
      <div class="lg:col-span-2 space-y-6">
        <div class="card p-6" data-aos="fade-up">
          <div class="flex items-start justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-4xl font-extrabold text-brand">${esc(r.group)}</span>
                <span class="badge ${r.urgency === "Critical" ? "badge-blood" : r.urgency === "Urgent" ? "badge-amber" : "badge-slate"}">${esc(r.urgency)}</span>
              </div>
              <h1 class="text-xl font-extrabold mt-2">${esc(r.units)} unit(s) needed for ${esc(r.patient)}</h1>
            </div>
            <span class="badge ${r.status === "fulfilled" ? "badge-green" : r.status === "open" ? "badge-amber" : "badge-green"}">${esc(r.status)}</span>
          </div>
          <div class="grid sm:grid-cols-2 gap-4 text-sm mt-5">
            ${row("bi-hospital", "Hospital", r.hospital)}
            ${row("bi-geo-alt", "Location", `${r.upazila || ""}, ${r.district}`)}
            ${row("bi-telephone", "Contact", r.contact)}
            ${row("bi-clock", "Needed by", fmtDate(r.neededBy, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}
            ${row("bi-info-circle", "Reason", r.reason)}
            ${row("bi-clock-history", "Posted", timeAgo(r.createdAt))}
          </div>
          <div class="flex flex-wrap gap-2 mt-6">
            <a href="tel:${esc(r.contact)}" class="btn btn-primary"><i class="bi bi-telephone-fill"></i> Call requester</a>
            <button class="btn btn-ghost" data-accept ${r.status === "fulfilled" ? "disabled" : ""}><i class="bi bi-hand-thumbs-up"></i> I can donate</button>
            <button class="btn btn-ghost" data-wa><i class="bi bi-whatsapp"></i> Share</button>
            <button class="btn btn-ghost" data-share><i class="bi bi-share"></i></button>
          </div>
        </div>

        <div class="card p-6" data-aos="fade-up">
          <h3 class="font-bold mb-4">Status timeline</h3>
          <div class="timeline" id="timeline">${timelineHtml(r)}</div>
        </div>

        ${r.accepted?.length ? `<div class="card p-6" data-aos="fade-up">
          <h3 class="font-bold mb-4">Donors who responded (${r.accepted.length})</h3>
          <div class="space-y-2">${r.accepted.map((a) => `<div class="flex items-center gap-3"><span class="w-9 h-9 rounded-full bg-emerald-500/15 text-emerald-500 grid place-items-center"><i class="bi bi-check-lg"></i></span><div><div class="font-semibold text-sm">${esc(a.name)}</div><a href="tel:${esc(a.phone)}" class="text-xs text-brand">${esc(a.phone)}</a></div></div>`).join("")}</div>
        </div>` : ""}
      </div>

      <div class="space-y-6">
        <div class="card p-6" data-aos="fade-left">
          <h3 class="font-bold mb-1">Nearby matching donors</h3>
          <p class="text-xs text-muted mb-4">Available, compatible donors in ${esc(r.district)}.</p>
          ${nearby.length ? nearby.map((d) => `<a href="#/donor/${d.id}" class="flex items-center gap-3 py-2 border-b border-line last:border-0">
            <span class="text-lg font-extrabold text-brand w-8">${esc(d.group)}</span>
            <div class="flex-1 min-w-0"><div class="font-semibold text-sm truncate">${esc(d.name)}</div><div class="text-xs text-muted truncate">${esc(d.upazila)}</div></div>
            <i class="bi bi-chevron-right text-muted"></i></a>`).join("") : `<p class="text-sm text-muted">No available donors found nearby. Try sharing the request.</p>`}
          <a href="#/find-blood?group=${encodeURIComponent(r.group)}&division=${encodeURIComponent(r.division || "")}" class="btn btn-ghost btn-sm btn-block mt-4">Find more donors</a>
        </div>
      </div>
    </div>
  </div>`;

  return {
    html,
    mount() {
      document.querySelector("[data-wa]").onclick = () => whatsappShare(`${shareText} ${shareUrl}`);
      document.querySelector("[data-share]").onclick = () => shareOrCopy({ title: "Blood request", text: shareText, url: shareUrl });
      document.querySelector("[data-accept]").onclick = () => acceptFlow(r);
    },
  };
}

function row(icon, label, value) {
  return `<div class="flex items-start gap-2"><i class="bi ${icon} text-brand mt-0.5"></i><div><div class="text-xs text-muted">${esc(label)}</div><div class="font-semibold">${esc(value)}</div></div></div>`;
}
function timelineHtml(r) {
  const steps = [...r.timeline];
  return steps.map((t, i) => `<div class="timeline-item ${i === steps.length - 1 && r.status !== "fulfilled" ? "active" : "done"}">
    <div class="font-semibold text-sm">${esc(t.label)}</div><div class="text-xs text-muted">${fmtDate(t.t, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div></div>`).join("");
}

function acceptFlow(r) {
  const { overlay, close } = modal({
    title: "Offer to donate",
    body: `<div class="space-y-3">
      <div class="field"><label class="label">Your name *</label><input class="input" id="a-name" placeholder="Your name"/></div>
      <div class="field"><label class="label">Your phone *</label><input class="input" id="a-phone" placeholder="01XXXXXXXXX"/></div>
      <p class="text-sm text-muted">Your contact will be shared with the requester so they can coordinate.</p>
    </div>`,
    footer: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Confirm</button>`,
  });
  overlay.querySelector("[data-ok]").onclick = () => {
    const name = overlay.querySelector("#a-name").value.trim();
    const phone = overlay.querySelector("#a-phone").value.trim();
    if (!name || !validPhoneBD(phone)) { toast("Enter your name and a valid phone.", "warn"); return; }
    const accepted = [...(r.accepted || []), { name, phone }];
    const timeline = [...r.timeline, { t: new Date().toISOString(), label: `${name} offered to donate` }];
    db.update("requests", r.id, { accepted, timeline, status: r.status === "open" ? "in-progress" : r.status });
    db.add("notifications", { title: "Donor responded 🎉", body: `${name} offered to donate ${r.group} for ${r.patient}.`, time: new Date().toISOString(), read: false, icon: "bi-hand-thumbs-up" });
    notify("Thank you! 🙏", "Your offer to donate has been recorded.");
    toast("Thank you! The requester has been notified.", "success");
    close(); location.reload();
  };
}
