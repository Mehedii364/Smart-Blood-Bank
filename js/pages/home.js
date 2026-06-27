/* =========================================================================
   Home page — hero with animated blood drop, live availability, statistics,
   quick search, recent donors & requests, top volunteers, partner hospitals,
   testimonials and FAQ.
   ========================================================================= */
import { db, stats } from "../lib/db.js";
import { BLOOD_GROUPS } from "../data/blood.js";
import { TESTIMONIALS, FAQ } from "../data/seed.js";
import { esc, initials, avatarStyle, nf } from "../lib/utils.js";
import { animateCounters } from "../lib/ui.js";
import { donorCard, requestCard } from "../components/cards.js";

export function home() {
  const s = stats();
  const donors = db.all("donors");
  const requests = db.all("requests");
  const volunteers = db.all("volunteers").slice().sort((a, b) => b.points - a.points).slice(0, 4);
  const hospitals = db.all("hospitals").slice(0, 4);
  const recentDonors = donors.slice(0, 6);
  const recentReq = requests.filter((r) => r.status !== "fulfilled").slice(0, 3);

  const html = `
  <!-- HERO -->
  <section class="hero-bg">
    <div class="container-app relative z-10 grid lg:grid-cols-2 gap-10 items-center pt-12 pb-8">
      <div data-aos="fade-right">
        <div class="eyebrow mb-3">Gaibandha District Blood Bank</div>
        <h1 class="h-display text-4xl sm:text-5xl xl:text-6xl">Every Drop <span class="text-gradient">Saves a Life</span></h1>
        <p class="text-muted text-lg mt-4 max-w-xl">Find verified blood donors, broadcast emergency requests and become a lifesaver — all in one fast, installable app built for Bangladesh.</p>
        <div class="flex flex-wrap gap-3 mt-7">
          <a href="#/request/new" class="btn btn-primary"><i class="bi bi-broadcast"></i> Emergency Request</a>
          <a href="#/become-donor" class="btn btn-ghost"><i class="bi bi-heart-pulse"></i> Become a Donor</a>
        </div>
        <div class="flex items-center gap-6 mt-8 text-sm">
          <div><span class="block stat-num text-brand">${nf(s.totalDonors)}+</span><span class="text-muted">Donors</span></div>
          <div class="w-px h-10 bg-line"></div>
          <div><span class="block stat-num text-emerald-500">${nf(s.availableDonors)}</span><span class="text-muted">Available now</span></div>
          <div class="w-px h-10 bg-line"></div>
          <div><span class="block stat-num">${nf(s.livesSaved)}</span><span class="text-muted">Lives saved</span></div>
        </div>
      </div>
      <div class="grid place-items-center" data-aos="zoom-in">
        <div class="relative">
          <div class="drop-rings"><span></span><span></span></div>
          <div class="blood-drop"></div>
        </div>
      </div>
    </div>

    <!-- quick search -->
    <div class="container-app relative z-10 pb-10">
      <form id="home-search" class="card glass p-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]" data-aos="fade-up">
        <div class="field"><label class="label">Blood group</label>
          <select class="select" name="group"><option value="">Any group</option>${BLOOD_GROUPS.map((g) => `<option>${g}</option>`).join("")}</select>
        </div>
        <div class="field"><label class="label">Search donors by name or area</label>
          <input class="input" name="q" placeholder="e.g. Sundarganj, Rafiqul…" />
        </div>
        <div class="field justify-end"><label class="label opacity-0 hidden sm:block">.</label>
          <button class="btn btn-primary btn-block"><i class="bi bi-search"></i> Search</button>
        </div>
      </form>
    </div>
  </section>

  <!-- LIVE AVAILABILITY -->
  <section class="container-app section">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span> Live Blood Availability</h2>
      <a href="#/find-donor" class="text-brand font-semibold text-sm">View all <i class="bi bi-arrow-right"></i></a>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
      ${BLOOD_GROUPS.map((g) => {
        const count = s.byGroup[g] || 0;
        const tone = count === 0 ? "text-rose-500" : count < 3 ? "text-amber-500" : "text-emerald-500";
        return `<a href="#/find-donor?group=${encodeURIComponent(g)}" class="card card-hover p-4 text-center" data-aos="zoom-in">
          <div class="text-2xl font-extrabold text-brand">${g}</div>
          <div class="text-3xl font-extrabold ${tone} mt-1">${count}</div>
          <div class="text-[11px] text-muted">available</div>
        </a>`;
      }).join("")}
    </div>
  </section>

  <!-- STATISTICS -->
  <section class="container-app section pt-0">
    <div class="grid grid-cols-2 lg:grid-cols-3 gap-4">
      ${statTile("bi-people-fill", "Total Donors", s.totalDonors)}
      ${statTile("bi-check-circle-fill", "Available Donors", s.availableDonors)}
      ${statTile("bi-broadcast", "Emergency Requests", s.emergencyRequests)}
      ${statTile("bi-heart-fill", "Lives Saved", s.livesSaved)}
      ${statTile("bi-droplet-fill", "Blood Given (units)", s.bloodGiven)}
      ${statTile("bi-hand-thumbs-up-fill", "Volunteers", s.volunteerCount)}
    </div>
  </section>

  <!-- RECENT REQUESTS -->
  ${recentReq.length ? `<section class="container-app section pt-0">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold">Recent Blood Requests</h2>
      <a href="#/requests" class="text-brand font-semibold text-sm">See all <i class="bi bi-arrow-right"></i></a>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${recentReq.map(requestCard).join("")}</div>
  </section>` : ""}

  <!-- RECENT DONORS -->
  <section class="container-app section pt-0">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold">Recent Donors</h2>
      <a href="#/find-donor" class="text-brand font-semibold text-sm">See all <i class="bi bi-arrow-right"></i></a>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${recentDonors.map(donorCard).join("")}</div>
  </section>

  <!-- TOP VOLUNTEERS + HOSPITALS -->
  <section class="container-app section pt-0 grid lg:grid-cols-2 gap-8">
    <div>
      <h2 class="text-2xl font-bold mb-6">Top Volunteers</h2>
      <div class="space-y-3">
        ${volunteers.map((v, i) => `<div class="card p-4 flex items-center gap-3" data-aos="fade-up">
          <span class="text-lg font-extrabold w-6 text-center ${i === 0 ? "text-amber-500" : "text-muted"}">#${i + 1}</span>
          <span class="w-10 h-10 rounded-full grid place-items-center text-white font-bold" style="${avatarStyle(v.name)}">${initials(v.name)}</span>
          <div class="flex-1 min-w-0"><div class="font-bold truncate">${esc(v.name)}</div><div class="text-xs text-muted">${esc(v.role)} • ${v.camps} camps</div></div>
          <span class="badge badge-blood">${nf(v.points)} pts</span>
        </div>`).join("")}
      </div>
      <a href="#/volunteer" class="btn btn-ghost btn-sm mt-4"><i class="bi bi-trophy"></i> Full leaderboard</a>
    </div>
    <div>
      <h2 class="text-2xl font-bold mb-6">Partner Hospitals</h2>
      <div class="space-y-3">
        ${hospitals.map((h) => `<a href="#/hospitals" class="card card-hover p-4 flex items-center gap-3" data-aos="fade-up">
          <span class="w-10 h-10 rounded-xl grid place-items-center bg-brand/10 text-brand text-lg"><i class="bi bi-hospital"></i></span>
          <div class="flex-1 min-w-0"><div class="font-bold truncate">${esc(h.name)}</div><div class="text-xs text-muted truncate">${esc(h.upazila)}, ${esc(h.district)}</div></div>
          ${h.bloodBank ? `<span class="badge badge-green">Blood bank</span>` : ""}
        </a>`).join("")}
      </div>
      <a href="#/hospitals" class="btn btn-ghost btn-sm mt-4"><i class="bi bi-hospital"></i> All hospitals</a>
    </div>
  </section>

  <!-- TESTIMONIALS -->
  <section class="container-app section pt-0">
    <h2 class="text-2xl font-bold mb-6 text-center">What People Say</h2>
    <div class="grid gap-4 md:grid-cols-3">
      ${TESTIMONIALS.map((t) => `<div class="card p-6" data-aos="fade-up">
        <i class="bi bi-quote text-4xl text-brand/30"></i>
        <p class="text-muted -mt-3">${esc(t.text)}</p>
        <div class="flex items-center gap-3 mt-4">
          <span class="w-10 h-10 rounded-full grid place-items-center text-white font-bold" style="${avatarStyle(t.name)}">${initials(t.name)}</span>
          <div><div class="font-bold text-sm">${esc(t.name)}</div><div class="text-xs text-muted">${esc(t.role)}</div></div>
        </div>
      </div>`).join("")}
    </div>
  </section>

  <!-- FAQ -->
  <section class="container-app section pt-0">
    <h2 class="text-2xl font-bold mb-6 text-center">Frequently Asked Questions</h2>
    <div class="max-w-3xl mx-auto space-y-3">
      ${FAQ.map((f) => `<details class="card p-4" data-aos="fade-up">
        <summary class="font-semibold cursor-pointer flex items-center justify-between">${esc(f.q)}<i class="bi bi-plus-lg"></i></summary>
        <p class="text-muted mt-3">${esc(f.a)}</p>
      </details>`).join("")}
    </div>
  </section>

  <!-- CTA -->
  <section class="container-app section pt-0">
    <div class="card p-8 sm:p-12 text-center text-white relative overflow-hidden" style="background:linear-gradient(135deg,#9f1239,#e11d48 55%,#7c3aed)">
      <h2 class="text-3xl font-extrabold">Ready to save a life today?</h2>
      <p class="opacity-90 mt-2 max-w-xl mx-auto">Join thousands of donors across Gaibandha. It takes two minutes to register and a lifetime of impact.</p>
      <div class="flex flex-wrap gap-3 justify-center mt-6">
        <a href="#/become-donor" class="btn bg-white text-brand"><i class="bi bi-heart-pulse"></i> Become a Donor</a>
        <a href="#/find-donor" class="btn btn-ghost !text-white !border-white/40"><i class="bi bi-search"></i> Find a Donor</a>
      </div>
    </div>
  </section>`;

  return {
    html,
    mount() {
      animateCounters(document.getElementById("main"));
      const form = document.getElementById("home-search");
      form.onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const q = new URLSearchParams();
        if (fd.get("group")) q.set("group", fd.get("group"));
        if (fd.get("q")) q.set("q", fd.get("q"));
        location.hash = "#/find-donor?" + q.toString();
      };
    },
  };
}

function statTile(icon, label, value) {
  return `<div class="card card-hover p-5" data-aos="zoom-in">
    <div class="w-11 h-11 rounded-xl grid place-items-center text-xl bg-brand/10 text-brand"><i class="bi ${icon}"></i></div>
    <div class="stat-num mt-3 counter" data-target="${value}">0</div>
    <div class="text-sm text-muted font-medium">${esc(label)}</div>
  </div>`;
}
