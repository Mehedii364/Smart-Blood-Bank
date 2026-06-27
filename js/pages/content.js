/* =========================================================================
   Static-ish content pages: News (list + detail), Health Tips, About + FAQ,
   Contact (working form), Notifications centre.
   ========================================================================= */
import { db } from "../lib/db.js";
import { FAQ } from "../data/seed.js";
import { NATIONAL_EMERGENCY } from "../data/blood.js";
import { esc, fmtDate, timeAgo, toast, validEmail } from "../lib/utils.js";
import { pageHeader, emptyState } from "../lib/ui.js";

/* ---------- News ---------- */
export function news() {
  const items = db.all("news");
  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Newsroom", title: "News & updates", subtitle: "Latest announcements from Gaibandha District Blood Bank." })}
    <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      ${items.map((n) => `<a href="#/news/${n.id}" class="card card-hover overflow-hidden block" data-aos="fade-up">
        <div class="h-36 grid place-items-center text-white text-4xl" style="background:linear-gradient(135deg,#9f1239,#e11d48 60%,#7c3aed)"><i class="bi bi-newspaper"></i></div>
        <div class="p-5">
          <div class="flex items-center gap-2 mb-2"><span class="badge badge-blood">${esc(n.tag)}</span><span class="text-xs text-muted">${fmtDate(n.date)}</span></div>
          <h3 class="font-bold line-clamp-2">${esc(n.title)}</h3>
          <p class="text-sm text-muted mt-2 line-clamp-3">${esc(n.excerpt)}</p>
          <span class="text-brand text-sm font-semibold mt-3 inline-block">Read more <i class="bi bi-arrow-right"></i></span>
        </div>
      </a>`).join("")}
    </div>
  </div>`;
  return { html };
}

export function newsDetail({ params }) {
  const n = db.get("news", params.id);
  if (!n) return { html: `<div class="container-app section">${emptyState("bi-newspaper", "Article not found", "", `<a href='#/news' class='btn btn-primary'>All news</a>`)}</div>` };
  const html = `
  <div class="container-app section max-w-3xl">
    <a href="#/news" class="text-sm text-muted hover:text-brand"><i class="bi bi-arrow-left"></i> All news</a>
    <div class="h-48 rounded-2xl grid place-items-center text-white text-5xl mt-4" style="background:linear-gradient(135deg,#9f1239,#e11d48 60%,#7c3aed)"><i class="bi bi-newspaper"></i></div>
    <div class="flex items-center gap-2 mt-5"><span class="badge badge-blood">${esc(n.tag)}</span><span class="text-sm text-muted">${fmtDate(n.date)}</span></div>
    <h1 class="h-display text-3xl mt-3">${esc(n.title)}</h1>
    <p class="text-lg text-muted mt-5 leading-relaxed">${esc(n.body)}</p>
  </div>`;
  return { html };
}

/* ---------- Health tips ---------- */
export function tips() {
  const items = db.all("tips");
  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Stay healthy", title: "Health tips for donors", subtitle: "Simple habits to donate safely and recover quickly." })}
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      ${items.map((t) => `<div class="card card-hover p-6" data-aos="zoom-in">
        <span class="w-12 h-12 rounded-xl grid place-items-center bg-brand/10 text-brand text-2xl"><i class="bi ${esc(t.icon)}"></i></span>
        <h3 class="font-bold mt-4">${esc(t.title)}</h3>
        <p class="text-sm text-muted mt-2">${esc(t.body)}</p>
      </div>`).join("")}
    </div>
  </div>`;
  return { html };
}

/* ---------- About + FAQ ---------- */
export function about() {
  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Who we are", title: "About Gaibandha District Blood Bank", subtitle: "A voluntary, non-profit platform on a mission to ensure no one in Gaibandha dies waiting for blood." })}
    <div class="grid lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-5">
        <div class="card p-6" data-aos="fade-up">
          <h3 class="font-bold text-lg mb-2">Our mission</h3>
          <p class="text-muted">We connect blood donors, patients, hospitals, volunteers and ambulance services into one fast, reliable ecosystem. Every feature is designed around a single goal — getting the right blood to the right person at the right time.</p>
        </div>
        <div class="grid sm:grid-cols-3 gap-4">
          ${value("bi-lightning-charge-fill", "Fast", "Emergency requests broadcast to matching donors instantly.")}
          ${value("bi-shield-check", "Trusted", "Verified donors and secure, role-based access.")}
          ${value("bi-heart-fill", "Free", "100% free and run by community volunteers.")}
        </div>
        <div class="card p-6" data-aos="fade-up">
          <h3 class="font-bold text-lg mb-4">Frequently asked questions</h3>
          <div class="space-y-3">
            ${FAQ.map((f) => `<details class="border-b border-line pb-3"><summary class="font-semibold cursor-pointer">${esc(f.q)}</summary><p class="text-muted mt-2 text-sm">${esc(f.a)}</p></details>`).join("")}
          </div>
        </div>
      </div>
      <div class="space-y-6">
        <div class="card p-6" data-aos="fade-left">
          <h3 class="font-bold mb-4">National emergency numbers</h3>
          <div class="space-y-2">
            ${NATIONAL_EMERGENCY.map((e) => `<a href="tel:${e.number.replace(/[^0-9+]/g, "")}" class="flex items-center gap-3 py-2 border-b border-line last:border-0">
              <span class="w-9 h-9 rounded-lg grid place-items-center bg-brand/10 text-brand"><i class="bi ${e.icon}"></i></span>
              <div class="flex-1"><div class="text-sm font-semibold">${esc(e.name)}</div><div class="text-xs text-muted">${esc(e.number)}</div></div>
              <i class="bi bi-telephone text-brand"></i></a>`).join("")}
          </div>
        </div>
      </div>
    </div>
  </div>`;
  return { html };
}
function value(icon, title, text) {
  return `<div class="card p-5 text-center" data-aos="zoom-in"><span class="w-12 h-12 mx-auto rounded-xl grid place-items-center bg-brand/10 text-brand text-2xl"><i class="bi ${icon}"></i></span><h4 class="font-bold mt-3">${esc(title)}</h4><p class="text-sm text-muted mt-1">${esc(text)}</p></div>`;
}

/* ---------- Contact ---------- */
export function contact() {
  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Get in touch", title: "Contact us", subtitle: "Questions, feedback or partnership ideas? We'd love to hear from you." })}
    <div class="grid lg:grid-cols-3 gap-6">
      <form id="contact-form" class="card p-6 space-y-4 lg:col-span-2" data-aos="fade-up">
        <div class="grid sm:grid-cols-2 gap-3">
          <div class="field"><label class="label">Name *</label><input class="input" name="name" required/></div>
          <div class="field"><label class="label">Email *</label><input class="input" name="email" type="email" required/></div>
        </div>
        <div class="field"><label class="label">Subject</label><input class="input" name="subject" placeholder="How can we help?"/></div>
        <div class="field"><label class="label">Message *</label><textarea class="textarea" name="message" rows="5" required></textarea></div>
        <button class="btn btn-primary"><i class="bi bi-send"></i> Send message</button>
      </form>
      <div class="space-y-4">
        ${info("bi-geo-alt-fill", "Address", "District Blood Bank, Station Road, Gaibandha 5700")}
        ${info("bi-telephone-fill", "Phone", "0541-61222 • 999 (emergency)")}
        ${info("bi-envelope-fill", "Email", "help@gaibandhabloodbank.org")}
        ${info("bi-clock-fill", "Hours", "Emergency line open 24/7")}
      </div>
    </div>
  </div>`;
  return {
    html,
    mount() {
      const form = document.getElementById("contact-form");
      form.onsubmit = (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(form));
        if (!fd.name?.trim() || !validEmail(fd.email) || !fd.message?.trim()) return toast("Please complete all required fields.", "warn");
        db.add("notifications", { title: "New contact message", body: `${fd.name}: ${fd.subject || "(no subject)"}`, time: new Date().toISOString(), read: false, icon: "bi-envelope" });
        toast("Message sent! We'll get back to you soon.", "success");
        form.reset();
      };
    },
  };
}
function info(icon, label, value) {
  return `<div class="card p-5 flex items-start gap-3" data-aos="fade-left"><span class="w-10 h-10 rounded-xl grid place-items-center bg-brand/10 text-brand text-lg"><i class="bi ${icon}"></i></span><div><div class="text-xs text-muted">${esc(label)}</div><div class="font-semibold">${esc(value)}</div></div></div>`;
}

/* ---------- Notifications ---------- */
export function notifications() {
  const items = db.all("notifications");
  const html = `
  <div class="container-app section max-w-2xl">
    ${pageHeader({ eyebrow: "Inbox", title: "Notifications",
      action: items.length ? `<button class="btn btn-ghost btn-sm" id="mark-all"><i class="bi bi-check2-all"></i> Mark all read</button>` : "" })}
    <div class="space-y-3" id="notif-list">
      ${items.length ? items.map((n) => `<div class="card p-4 flex items-start gap-3 ${n.read ? "opacity-70" : ""}" data-aos="fade-up">
        <span class="w-10 h-10 rounded-xl grid place-items-center bg-brand/10 text-brand text-lg shrink-0"><i class="bi ${esc(n.icon || "bi-bell")}"></i></span>
        <div class="flex-1 min-w-0"><div class="font-semibold">${esc(n.title)}</div><div class="text-sm text-muted">${esc(n.body)}</div><div class="text-xs text-muted mt-1">${timeAgo(n.time)}</div></div>
        ${!n.read ? `<span class="w-2.5 h-2.5 rounded-full bg-brand mt-1.5"></span>` : ""}
      </div>`).join("") : emptyState("bi-bell-slash", "No notifications", "You're all caught up.")}
    </div>
  </div>`;
  return {
    html,
    mount() {
      document.getElementById("mark-all")?.addEventListener("click", () => {
        db.set("notifications", db.all("notifications").map((n) => ({ ...n, read: true })));
        toast("All marked as read.", "success"); location.reload();
      });
    },
  };
}
