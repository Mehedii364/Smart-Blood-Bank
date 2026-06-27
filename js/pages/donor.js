/* =========================================================================
   Donor detail, public QR verification page and the "Become a Donor"
   registration flow (which issues a digital ID card).
   ========================================================================= */
import { db } from "../lib/db.js";
import { BLOOD_GROUPS, compatibility } from "../data/blood.js";
import { esc, initials, avatarStyle, star, timeAgo, fmtDate, toast, modal, shareOrCopy, whatsappShare, downloadNodeAsPNG, downloadNodeAsPDF, validPhoneBD, validEmail } from "../lib/utils.js";
import { pageHeader, emptyState, locationSelects, wireLocationSelects } from "../lib/ui.js";
import { idCardNode } from "../components/idcard.js";
import { setUser, getUser } from "../lib/store.js";
import { notify } from "../lib/pwa.js";

/* ---------- Donor detail ---------- */
export function donorDetail({ params }) {
  const d = db.get("donors", params.id);
  if (!d) return { html: `<div class="container-app section">${emptyState("bi-person-x", "Donor not found", "This donor may have been removed.", `<a href='#/find-donor' class='btn btn-primary'>Back to search</a>`)}</div>` };
  const comp = compatibility(d.group);
  const shareText = `${d.name} (${d.group}) is a blood donor on Gaibandha Blood Bank.`;
  const shareUrl = `${location.origin}${location.pathname}#/donor/${d.id}`;

  const html = `
  <div class="container-app section">
    <a href="#/find-donor" class="text-sm text-muted hover:text-brand"><i class="bi bi-arrow-left"></i> Back to donors</a>
    <div class="grid lg:grid-cols-3 gap-6 mt-4">
      <!-- left: profile -->
      <div class="lg:col-span-2 space-y-6">
        <div class="card p-6" data-aos="fade-up">
          <div class="flex flex-wrap items-center gap-4">
            <span class="w-20 h-20 rounded-2xl grid place-items-center text-white text-2xl font-extrabold" style="${avatarStyle(d.name)}">${d.photo ? `<img src="${esc(d.photo)}" class="w-full h-full object-cover rounded-2xl"/>` : initials(d.name)}</span>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <h1 class="text-2xl font-extrabold">${esc(d.name)}</h1>
                ${d.verified ? `<i class="bi bi-patch-check-fill text-sky-500 text-xl" title="Verified donor"></i>` : ""}
              </div>
              <div class="flex items-center gap-2 mt-1 text-sm text-muted">${star(d.rating)} <span>${d.rating}</span> • <span><i class="bi bi-geo-alt"></i> ${esc(d.upazila)}, ${esc(d.district)}</span></div>
              <div class="flex flex-wrap gap-2 mt-3">
                <span class="badge badge-blood text-base px-3"><i class="bi bi-droplet-fill"></i> ${esc(d.group)}</span>
                ${d.available ? `<span class="badge badge-green">Available now</span>` : `<span class="badge badge-slate">Currently unavailable</span>`}
                ${(d.badges || []).map((b) => `<span class="badge badge-amber"><i class="bi bi-award"></i> ${esc(b)}</span>`).join("")}
              </div>
            </div>
          </div>
          <p class="text-muted mt-4">${esc(d.bio || "")}</p>
          <div class="flex flex-wrap gap-2 mt-5">
            <a href="tel:${esc(d.phone)}" class="btn btn-primary"><i class="bi bi-telephone-fill"></i> Call</a>
            <a href="sms:${esc(d.phone)}" class="btn btn-ghost"><i class="bi bi-chat-dots"></i> SMS</a>
            <button class="btn btn-ghost" data-wa><i class="bi bi-whatsapp"></i> WhatsApp</button>
            <button class="btn btn-ghost" data-share><i class="bi bi-share"></i> Share</button>
          </div>
        </div>

        <!-- details grid -->
        <div class="card p-6" data-aos="fade-up">
          <h3 class="font-bold mb-4">Donor details</h3>
          <div class="grid sm:grid-cols-2 gap-4 text-sm">
            ${detail("Gender", d.gender)}
            ${detail("Age", d.age + " years")}
            ${detail("Weight", d.weight + " kg")}
            ${detail("Phone", d.phone)}
            ${detail("Email", d.email)}
            ${detail("Last donation", d.lastDonation ? fmtDate(d.lastDonation) : "No record")}
            ${detail("Total donations", String(d.donations))}
            ${detail("Emergency contact", d.emergencyContact || "—")}
          </div>
        </div>

        <!-- compatibility -->
        <div class="card p-6" data-aos="fade-up">
          <h3 class="font-bold mb-4">Blood compatibility</h3>
          <div class="grid sm:grid-cols-2 gap-4">
            <div><div class="text-sm text-muted mb-2">Can donate to</div><div class="flex flex-wrap gap-1.5">${comp.donateTo.map((g) => `<span class="badge badge-green">${g}</span>`).join("")}</div></div>
            <div><div class="text-sm text-muted mb-2">Can receive from</div><div class="flex flex-wrap gap-1.5">${comp.receiveFrom.map((g) => `<span class="badge badge-blood">${g}</span>`).join("")}</div></div>
          </div>
        </div>

        <!-- donation history -->
        <div class="card p-6" data-aos="fade-up">
          <h3 class="font-bold mb-4">Donation history</h3>
          ${d.donations ? `<div class="timeline">${historyItems(d)}</div>` : `<p class="text-muted text-sm">No donation records yet.</p>`}
        </div>
      </div>

      <!-- right: ID card + actions -->
      <div class="space-y-6">
        <div class="card p-6" data-aos="fade-left">
          <h3 class="font-bold mb-4">Digital ID card</h3>
          <div id="idcard-host"></div>
          <div class="grid grid-cols-2 gap-2 mt-5">
            <button class="btn btn-ghost btn-sm" data-dl-png><i class="bi bi-image"></i> PNG</button>
            <button class="btn btn-ghost btn-sm" data-dl-pdf><i class="bi bi-filetype-pdf"></i> PDF</button>
            <button class="btn btn-ghost btn-sm" data-print><i class="bi bi-printer"></i> Print</button>
            <button class="btn btn-ghost btn-sm" data-cert><i class="bi bi-award"></i> Certificate</button>
          </div>
        </div>
        <div class="card p-6 text-center" data-aos="fade-left">
          <h3 class="font-bold mb-3">Verify with QR</h3>
          <div class="grid place-items-center"><div id="verify-qr" class="bg-white p-3 rounded-xl"></div></div>
          <p class="text-xs text-muted mt-3">Scan to open this donor's verification page.</p>
        </div>
      </div>
    </div>
  </div>`;

  return {
    html,
    mount() {
      const host = document.getElementById("idcard-host");
      const card = idCardNode(d);
      host.appendChild(card);
      import("../lib/utils.js").then((u) => u.makeQR(document.getElementById("verify-qr"), shareUrl, 150));
      document.querySelector("[data-wa]").onclick = () => whatsappShare(`${shareText} ${shareUrl}`);
      document.querySelector("[data-share]").onclick = () => shareOrCopy({ title: d.name, text: shareText, url: shareUrl });
      document.querySelector("[data-dl-png]").onclick = () => downloadNodeAsPNG(card, `donor-${d.id}.png`);
      document.querySelector("[data-dl-pdf]").onclick = () => downloadNodeAsPDF(card, `donor-${d.id}.pdf`);
      document.querySelector("[data-print]").onclick = () => printCard(card);
      document.querySelector("[data-cert]").onclick = () => certificate(d);
    },
  };
}

function detail(label, value) {
  return `<div><div class="text-muted text-xs">${esc(label)}</div><div class="font-semibold">${esc(value)}</div></div>`;
}
function historyItems(d) {
  const items = [];
  let date = d.lastDonation ? new Date(d.lastDonation) : new Date();
  for (let i = 0; i < Math.min(d.donations, 6); i++) {
    items.push(`<div class="timeline-item done"><div class="font-semibold text-sm">Whole blood donation</div><div class="text-xs text-muted">${fmtDate(date)} • ${esc(d.upazila)}</div></div>`);
    date = new Date(date.getTime() - 100 * 864e5);
  }
  return items.join("");
}

function printCard(card) {
  const w = window.open("", "_blank", "width=420,height=640");
  w.document.write(`<html><head><title>Donor ID</title><link rel="stylesheet" href="${location.origin}${location.pathname.replace(/index\.html$/, "")}css/styles.css"></head><body style="display:grid;place-items:center;padding:24px;">${card.outerHTML}</body></html>`);
  w.document.close(); setTimeout(() => w.print(), 600);
}

function certificate(d) {
  const node = document.createElement("div");
  node.style.cssText = "width:640px;padding:34px;background:#fff;color:#0f172a;border:10px solid #e11d48;border-radius:16px;text-align:center;font-family:'Plus Jakarta Sans',sans-serif;";
  node.innerHTML = `
    <div style="font-size:42px;color:#e11d48">🩸</div>
    <div style="letter-spacing:.2em;font-size:12px;color:#64748b;font-weight:700">GAIBANDHA DISTRICT BLOOD BANK</div>
    <h1 style="font-size:30px;margin:8px 0;color:#9f1239">Certificate of Appreciation</h1>
    <p style="color:#475569">This certificate is proudly presented to</p>
    <h2 style="font-size:26px;margin:6px 0">${esc(d.name)}</h2>
    <p style="color:#475569;max-width:480px;margin:8px auto">in heartfelt recognition of <b>${d.donations}</b> voluntary blood donation(s) and the precious lives saved through this selfless service.</p>
    <div style="display:flex;justify-content:space-between;margin-top:34px;font-size:12px;color:#475569">
      <div>Donor ID: ${esc(d.id)}<br>Group: ${esc(d.group)}</div>
      <div>Date: ${fmtDate(new Date())}<br>Authorised Signature</div>
    </div>`;
  const { overlay } = modal({ title: "Donation certificate", size: "max-w-2xl", body: node, footer: `<button class="btn btn-ghost" data-png>Download PNG</button><button class="btn btn-primary" data-pdf>Download PDF</button>` });
  overlay.querySelector("[data-png]").onclick = () => downloadNodeAsPNG(node, `certificate-${d.id}.png`);
  overlay.querySelector("[data-pdf]").onclick = () => downloadNodeAsPDF(node, `certificate-${d.id}.pdf`);
}

/* ---------- Public verification page ---------- */
export function verifyDonor({ params }) {
  const d = db.get("donors", params.id);
  const html = `
  <div class="container-app section max-w-xl">
    <div class="card p-8 text-center" data-aos="zoom-in">
      ${d ? `
        <div class="w-16 h-16 mx-auto rounded-full grid place-items-center text-3xl ${d.verified ? "bg-emerald-500/15 text-emerald-500" : "bg-amber-500/15 text-amber-500"}">
          <i class="bi ${d.verified ? "bi-patch-check-fill" : "bi-exclamation-circle"}"></i></div>
        <h1 class="text-2xl font-extrabold mt-4">${d.verified ? "Verified Donor" : "Registered Donor"}</h1>
        <p class="text-muted">${d.verified ? "This donor's identity is verified by Gaibandha District Blood Bank." : "This donor is registered but not yet verified."}</p>
        <div class="card p-4 mt-5 text-left grid grid-cols-2 gap-3 text-sm">
          ${detail("Name", d.name)} ${detail("Donor ID", d.id)}
          ${detail("Blood group", d.group)} ${detail("Location", d.upazila + ", " + d.district)}
          ${detail("Donations", String(d.donations))} ${detail("Status", d.available ? "Available" : "Unavailable")}
        </div>
        <a href="#/donor/${d.id}" class="btn btn-primary mt-6"><i class="bi bi-person"></i> View full profile</a>
      ` : `
        <div class="w-16 h-16 mx-auto rounded-full grid place-items-center text-3xl bg-rose-500/15 text-rose-500"><i class="bi bi-x-circle"></i></div>
        <h1 class="text-2xl font-extrabold mt-4">Invalid ID</h1>
        <p class="text-muted">No donor found for this QR code.</p>
        <a href="#/" class="btn btn-primary mt-6">Go home</a>`}
    </div>
  </div>`;
  return { html };
}

/* ---------- Become a donor ---------- */
export function becomeDonor() {
  const html = `
  <div class="container-app section max-w-3xl">
    ${pageHeader({ eyebrow: "Join the lifesavers", title: "Become a blood donor", subtitle: "Register in two minutes and instantly receive your digital donor ID card and QR code." })}
    <form id="donor-form" class="card p-6 space-y-5" novalidate data-aos="fade-up">
      <div class="grid sm:grid-cols-2 gap-3">
        <div class="field"><label class="label">Full name *</label><input class="input" name="name" required placeholder="Your name" /><span class="err hidden"></span></div>
        <div class="field"><label class="label">Phone (BD) *</label><input class="input" name="phone" required placeholder="01XXXXXXXXX" /><span class="err hidden"></span></div>
        <div class="field"><label class="label">Email</label><input class="input" name="email" type="email" placeholder="you@example.com" /><span class="err hidden"></span></div>
        <div class="field"><label class="label">Blood group *</label><select class="select" name="group" required><option value="">Select</option>${BLOOD_GROUPS.map((g) => `<option>${g}</option>`).join("")}</select></div>
        <div class="field"><label class="label">Gender *</label><select class="select" name="gender" required><option value="">Select</option><option>Male</option><option>Female</option></select></div>
        <div class="field"><label class="label">Date of birth *</label><input class="input" name="dob" type="date" required /></div>
        <div class="field"><label class="label">Weight (kg) *</label><input class="input" name="weight" type="number" min="30" max="200" required placeholder="e.g. 60" /></div>
        <div class="field"><label class="label">Last donation date</label><input class="input" name="last" type="date" /></div>
      </div>
      ${locationSelects({ prefix: "donor", required: true })}
      <div class="field"><label class="label">Emergency contact</label><input class="input" name="emergency" placeholder="Relative's phone" /></div>
      <div class="field"><label class="label">Short bio</label><textarea class="textarea" name="bio" rows="2" placeholder="Tell people why you donate…"></textarea></div>
      <label class="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" required class="w-4 h-4 mt-0.5 accent-rose-600"/> I confirm the information is accurate and consent to being contacted for blood donation.</label>
      <button class="btn btn-primary btn-block"><i class="bi bi-heart-pulse"></i> Register as donor</button>
    </form>
  </div>`;

  return {
    html,
    mount() {
      wireLocationSelects("donor");
      const form = document.getElementById("donor-form");
      form.onsubmit = (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(form));
        const errors = [];
        if (!fd.name?.trim()) errors.push("name");
        if (!validPhoneBD(fd.phone)) errors.push("phone");
        if (fd.email && !validEmail(fd.email)) errors.push("email");
        if (!fd.group) errors.push("group");
        if (!fd.consent) { toast("Please accept the consent statement.", "warn"); return; }
        const div = document.getElementById("donor-division").value;
        const dis = document.getElementById("donor-district").value;
        if (!div || !dis) { toast("Please select your division and district.", "warn"); return; }
        if (errors.length) { toast("Please fix the highlighted fields.", "error"); return; }

        const age = fd.dob ? Math.floor((Date.now() - new Date(fd.dob)) / 31557600000) : 0;
        const donor = db.add("donors", {
          name: fd.name.trim(), phone: fd.phone.trim(), email: fd.email?.trim() || "",
          group: fd.group, gender: fd.gender, age, weight: Number(fd.weight) || 0,
          division: div, district: dis,
          upazila: document.getElementById("donor-upazila").value || "",
          union: document.getElementById("donor-union").value || "",
          lastDonation: fd.last || null, donations: fd.last ? 1 : 0,
          available: true, verified: false, rating: 5, badges: [],
          emergencyContact: fd.emergency || "", bio: fd.bio || "Voluntary blood donor.",
          photo: "", role: "donor", createdAt: new Date().toISOString(),
        });
        // link to logged-in user if any
        const u = getUser(); if (u) { setUser({ ...u, donorId: donor.id, role: u.role === "admin" ? "admin" : "donor" }); }
        db.add("notifications", { title: "New donor registered", body: `${donor.name} (${donor.group}) joined as a donor.`, time: new Date().toISOString(), read: false, icon: "bi-person-plus" });
        notify("Welcome, lifesaver! 🩸", "Your digital donor ID is ready.");
        toast("Registered! Your donor ID card is ready.", "success");
        location.hash = "#/donor/" + donor.id;
      };
    },
  };
}
