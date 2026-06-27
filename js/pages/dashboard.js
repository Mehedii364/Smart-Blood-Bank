/* =========================================================================
   Analytics dashboard — live stat tiles plus Chart.js visualisations
   (donation trend, requests by group, availability doughnut, top districts).
   ========================================================================= */
import { db, stats } from "../lib/db.js";
import { BLOOD_GROUPS } from "../data/blood.js";
import { esc, nf } from "../lib/utils.js";
import { pageHeader, animateCounters } from "../lib/ui.js";
import { lineChart, barChart, doughnutChart, ready } from "../lib/charts.js";

export function dashboard() {
  const s = stats();
  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Analytics", title: "Live dashboard", subtitle: "Real-time insight into donors, requests and impact across the district." })}

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      ${tile("bi-people-fill", "Total donors", s.totalDonors, "brand")}
      ${tile("bi-check-circle-fill", "Available now", s.availableDonors, "emerald-500")}
      ${tile("bi-clipboard-pulse", "Open requests", s.openRequests, "amber-500")}
      ${tile("bi-heart-fill", "Lives saved", s.livesSaved, "rose-500")}
    </div>

    <div class="grid lg:grid-cols-2 gap-6">
      <div class="card p-6" data-aos="fade-up">
        <h3 class="font-bold mb-4">Donation trend (last 6 months)</h3>
        <div class="h-64"><canvas id="ch-trend"></canvas></div>
      </div>
      <div class="card p-6" data-aos="fade-up">
        <h3 class="font-bold mb-4">Requests by blood group</h3>
        <div class="h-64"><canvas id="ch-req"></canvas></div>
      </div>
      <div class="card p-6" data-aos="fade-up">
        <h3 class="font-bold mb-4">Available donors by group</h3>
        <div class="h-64"><canvas id="ch-avail"></canvas></div>
      </div>
      <div class="card p-6" data-aos="fade-up">
        <h3 class="font-bold mb-4">Donors by upazila (top)</h3>
        <div class="h-64"><canvas id="ch-area"></canvas></div>
      </div>
    </div>

    <div class="grid sm:grid-cols-3 gap-4 mt-8">
      ${tile("bi-droplet-fill", "Blood given (units)", s.bloodGiven, "brand")}
      ${tile("bi-hand-thumbs-up-fill", "Volunteers", s.volunteerCount, "violet-500")}
      ${tile("bi-activity", "Total donations", s.totalDonations, "sky-500")}
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      animateCounters(root);
      const draw = () => {
        if (!ready()) { setTimeout(draw, 200); return; }
        // donation trend
        const months = []; const now = new Date();
        for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push(d.toLocaleString(undefined, { month: "short" })); }
        const base = Math.max(8, Math.round(s.totalDonations / 12));
        const trend = months.map((_, i) => base + Math.round(Math.sin(i) * 6) + i * 3 + (i === 5 ? 8 : 0));
        lineChart("ch-trend", months, trend);

        // requests by group
        const reqByGroup = BLOOD_GROUPS.map((g) => db.where("requests", (r) => r.group === g).length);
        barChart("ch-req", BLOOD_GROUPS, reqByGroup);

        // availability doughnut
        doughnutChart("ch-avail", BLOOD_GROUPS, BLOOD_GROUPS.map((g) => s.byGroup[g] || 0));

        // donors by upazila
        const byArea = {};
        db.all("donors").forEach((d) => { byArea[d.upazila] = (byArea[d.upazila] || 0) + 1; });
        const top = Object.entries(byArea).sort((a, b) => b[1] - a[1]).slice(0, 6);
        barChart("ch-area", top.map((t) => t[0]), top.map((t) => t[1]), "Donors");
      };
      draw();
    },
  };
}

function tile(icon, label, value, accent) {
  return `<div class="card card-hover p-5" data-aos="zoom-in">
    <div class="w-11 h-11 rounded-xl grid place-items-center text-xl bg-${accent}/10 text-${accent}"><i class="bi ${icon}"></i></div>
    <div class="stat-num mt-3 counter" data-target="${value}">0</div>
    <div class="text-sm text-muted font-medium">${esc(label)}</div>
  </div>`;
}
