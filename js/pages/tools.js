/* =========================================================================
   Tools & calculators:
     • Donation eligibility calculator
     • BMI calculator
     • Blood compatibility calculator + full matrix chart
     • AI-style smart blood matching (scores best donors for a request)
     • Voice search (Web Speech API)
     • Download center (export donors/hospitals/requests as CSV)
   ========================================================================= */
import { db } from "../lib/db.js";
import { BLOOD_GROUPS, compatibility, eligibility, canDonate } from "../data/blood.js";
import { esc, toast, downloadCSV } from "../lib/utils.js";
import { pageHeader, reveal } from "../lib/ui.js";

export function tools() {
  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Smart tools", title: "Calculators & tools", subtitle: "Check eligibility, BMI, blood compatibility and find the best-matched donors." })}

    <div class="flex flex-wrap gap-2 mb-6" id="tool-tabs">
      ${tab("eligibility", "bi-calendar-check", "Eligibility", true)}
      ${tab("bmi", "bi-speedometer2", "BMI")}
      ${tab("compat", "bi-arrow-left-right", "Compatibility")}
      ${tab("ai", "bi-stars", "AI Matching")}
      ${tab("download", "bi-cloud-download", "Download Center")}
    </div>

    <div id="tool-panel"></div>
  </div>`;

  return {
    html,
    mount() {
      const panel = document.getElementById("tool-panel");
      const panels = { eligibility: elig, bmi, compat, ai, download: downloadCenter };
      const show = (key) => {
        document.querySelectorAll("#tool-tabs .chip").forEach((c) => c.classList.toggle("active", c.dataset.tab === key));
        panel.innerHTML = panels[key].html();
        panels[key].mount?.(panel);
        reveal(panel);
      };
      document.querySelectorAll("#tool-tabs .chip").forEach((c) => c.onclick = () => show(c.dataset.tab));
      show("eligibility");
    },
  };
}
function tab(key, icon, label, active = false) {
  return `<button class="chip ${active ? "active" : ""}" data-tab="${key}"><i class="bi ${icon}"></i> ${label}</button>`;
}

/* ---- Eligibility ---- */
const elig = {
  html: () => `
    <div class="grid lg:grid-cols-2 gap-6" data-aos="fade-up">
      <div class="card p-6 space-y-4">
        <h3 class="font-bold">Donation eligibility</h3>
        <div class="grid grid-cols-2 gap-3">
          <div class="field"><label class="label">Age</label><input class="input" id="e-age" type="number" placeholder="years"/></div>
          <div class="field"><label class="label">Weight (kg)</label><input class="input" id="e-weight" type="number" placeholder="kg"/></div>
          <div class="field"><label class="label">Gender</label><select class="select" id="e-gender"><option>Male</option><option>Female</option></select></div>
          <div class="field"><label class="label">Last donation</label><input class="input" id="e-last" type="date"/></div>
        </div>
        <button class="btn btn-primary btn-block" id="e-check">Check eligibility</button>
      </div>
      <div class="card p-6" id="e-result"><p class="text-muted">Fill in your details to check if you can donate.</p></div>
    </div>`,
  mount(root) {
    root.querySelector("#e-check").onclick = () => {
      const res = eligibility({
        age: root.querySelector("#e-age").value, weight: root.querySelector("#e-weight").value,
        gender: root.querySelector("#e-gender").value, lastDonation: root.querySelector("#e-last").value || null,
      });
      root.querySelector("#e-result").innerHTML = res.eligible
        ? `<div class="text-center py-4"><div class="w-16 h-16 mx-auto rounded-full grid place-items-center bg-emerald-500/15 text-emerald-500 text-3xl"><i class="bi bi-check-lg"></i></div>
            <h3 class="text-xl font-bold mt-3 text-emerald-500">You're eligible to donate! 🎉</h3>
            <p class="text-muted mt-1">Thank you for being a lifesaver.</p>
            <a href="#/become-donor" class="btn btn-primary mt-4">Register as donor</a></div>`
        : `<div class="py-2"><div class="flex items-center gap-2 text-amber-500 font-bold"><i class="bi bi-exclamation-triangle-fill"></i> Not eligible right now</div>
            <ul class="mt-3 space-y-2 text-sm text-muted list-disc pl-5">${res.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
            ${res.nextDate ? `<p class="text-sm mt-3">Next eligible date: <b>${res.nextDate.toLocaleDateString()}</b></p>` : ""}</div>`;
    };
  },
};

/* ---- BMI ---- */
const bmi = {
  html: () => `
    <div class="grid lg:grid-cols-2 gap-6" data-aos="fade-up">
      <div class="card p-6 space-y-4">
        <h3 class="font-bold">BMI calculator</h3>
        <div class="grid grid-cols-2 gap-3">
          <div class="field"><label class="label">Height (cm)</label><input class="input" id="b-h" type="number" placeholder="cm"/></div>
          <div class="field"><label class="label">Weight (kg)</label><input class="input" id="b-w" type="number" placeholder="kg"/></div>
        </div>
        <button class="btn btn-primary btn-block" id="b-calc">Calculate BMI</button>
      </div>
      <div class="card p-6 grid place-items-center text-center" id="b-result"><p class="text-muted">Enter height and weight.</p></div>
    </div>`,
  mount(root) {
    root.querySelector("#b-calc").onclick = () => {
      const h = Number(root.querySelector("#b-h").value) / 100;
      const w = Number(root.querySelector("#b-w").value);
      if (!h || !w) return toast("Enter height and weight.", "warn");
      const v = w / (h * h);
      const cat = v < 18.5 ? ["Underweight", "text-sky-500"] : v < 25 ? ["Normal", "text-emerald-500"] : v < 30 ? ["Overweight", "text-amber-500"] : ["Obese", "text-rose-500"];
      root.querySelector("#b-result").innerHTML = `<div><div class="text-5xl font-extrabold ${cat[1]}">${v.toFixed(1)}</div><div class="text-lg font-bold ${cat[1]} mt-1">${cat[0]}</div><p class="text-sm text-muted mt-2">A normal BMI (18.5–24.9) is ideal for donating.</p></div>`;
    };
  },
};

/* ---- Compatibility ---- */
const compat = {
  html: () => `
    <div class="space-y-6" data-aos="fade-up">
      <div class="card p-6">
        <h3 class="font-bold mb-4">Check compatibility</h3>
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="field"><label class="label">Your blood group</label><select class="select" id="c-group">${BLOOD_GROUPS.map((g) => `<option>${g}</option>`).join("")}</select></div>
        </div>
        <div id="c-out" class="mt-4"></div>
      </div>
      <div class="card p-6 overflow-x-auto">
        <h3 class="font-bold mb-4">Full compatibility chart</h3>
        <table class="w-full text-center text-sm min-w-[520px]">
          <thead><tr><th class="p-2 text-left">Donor ↓ / Recipient →</th>${BLOOD_GROUPS.map((g) => `<th class="p-2">${g}</th>`).join("")}</tr></thead>
          <tbody>${BLOOD_GROUPS.map((dg) => `<tr class="border-t border-line"><td class="p-2 text-left font-bold text-brand">${dg}</td>${BLOOD_GROUPS.map((rg) => `<td class="p-2">${canDonate(dg, rg) ? `<i class="bi bi-check-circle-fill text-emerald-500"></i>` : `<i class="bi bi-x text-muted/50"></i>`}</td>`).join("")}</tr>`).join("")}</tbody>
        </table>
      </div>
    </div>`,
  mount(root) {
    const render = () => {
      const g = root.querySelector("#c-group").value;
      const c = compatibility(g);
      root.querySelector("#c-out").innerHTML = `<div class="grid sm:grid-cols-2 gap-4">
        <div class="card p-4"><div class="text-sm text-muted mb-2"><b class="text-brand">${g}</b> can donate to</div><div class="flex flex-wrap gap-1.5">${c.donateTo.map((x) => `<span class="badge badge-green">${x}</span>`).join("")}</div></div>
        <div class="card p-4"><div class="text-sm text-muted mb-2"><b class="text-brand">${g}</b> can receive from</div><div class="flex flex-wrap gap-1.5">${c.receiveFrom.map((x) => `<span class="badge badge-blood">${x}</span>`).join("")}</div></div>
      </div>`;
    };
    root.querySelector("#c-group").onchange = render; render();
  },
};

/* ---- AI matching ---- */
const ai = {
  html: () => `
    <div class="space-y-6" data-aos="fade-up">
      <div class="card p-6">
        <h3 class="font-bold mb-1"><i class="bi bi-stars text-brand"></i> Smart blood matching</h3>
        <p class="text-sm text-muted mb-4">Ranks available donors for a request by compatibility, location, recency, rating and verification.</p>
        <div class="grid sm:grid-cols-3 gap-3">
          <div class="field"><label class="label">Recipient group</label><select class="select" id="ai-group">${BLOOD_GROUPS.map((g) => `<option>${g}</option>`).join("")}</select></div>
          <div class="field"><label class="label">District</label><input class="input" id="ai-district" value="Gaibandha"/></div>
          <div class="field"><label class="label">Voice search</label><button class="btn btn-ghost btn-block" id="ai-voice"><i class="bi bi-mic"></i> Speak group</button></div>
        </div>
        <button class="btn btn-primary btn-block mt-4" id="ai-run"><i class="bi bi-stars"></i> Find best matches</button>
      </div>
      <div id="ai-out"></div>
    </div>`,
  mount(root) {
    const run = () => {
      const group = root.querySelector("#ai-group").value;
      const district = root.querySelector("#ai-district").value.trim().toLowerCase();
      const donors = db.all("donors").filter((d) => d.available && canDonate(d.group, group));
      const now = Date.now();
      const scored = donors.map((d) => {
        let score = 0;
        if (d.group === group) score += 40; else score += 20;                  // exact group bonus
        if (district && d.district.toLowerCase() === district) score += 25;     // location
        score += Math.min(15, (d.rating || 0) * 3);                            // rating
        score += Math.min(10, (d.donations || 0));                            // experience
        if (d.verified) score += 10;                                          // trust
        const days = d.lastDonation ? (now - new Date(d.lastDonation)) / 864e5 : 999;
        if (days > 120) score += 10; else if (days > 90) score += 5;          // ready to donate
        return { d, score: Math.min(100, Math.round(score)) };
      }).sort((a, b) => b.score - a.score).slice(0, 8);

      root.querySelector("#ai-out").innerHTML = scored.length ? `<div class="grid gap-3">${scored.map(({ d, score }) => `
        <a href="#/donor/${d.id}" class="card card-hover p-4 flex items-center gap-3">
          <span class="text-xl font-extrabold text-brand w-10">${esc(d.group)}</span>
          <div class="flex-1 min-w-0"><div class="font-semibold truncate">${esc(d.name)} ${d.verified ? `<i class="bi bi-patch-check-fill text-sky-500"></i>` : ""}</div><div class="text-xs text-muted truncate">${esc(d.upazila)}, ${esc(d.district)} • ${d.donations} donations</div></div>
          <div class="text-right"><div class="text-lg font-extrabold ${score > 75 ? "text-emerald-500" : score > 50 ? "text-amber-500" : "text-muted"}">${score}%</div><div class="text-[10px] text-muted">match</div></div>
        </a>`).join("")}</div>` : `<div class="card p-6 text-center text-muted">No matching available donors found.</div>`;
    };
    root.querySelector("#ai-run").onclick = run;
    root.querySelector("#ai-voice").onclick = () => voiceSearch((text) => {
      const found = BLOOD_GROUPS.find((g) => text.toUpperCase().replace(/\s/g, "").includes(g.replace("+", "POSITIVE").replace("-", "NEGATIVE")) || text.toUpperCase().includes(g));
      const m = text.match(/\b(a|b|ab|o)\s*(positive|negative|plus|minus|\+|-)?/i);
      if (m) { let g = m[1].toUpperCase() + ((/neg|minus|-/i.test(m[2] || "")) ? "-" : "+"); if (BLOOD_GROUPS.includes(g)) { root.querySelector("#ai-group").value = g; toast(`Heard: ${g}`, "info"); run(); return; } }
      if (found) { root.querySelector("#ai-group").value = found; run(); }
      else toast(`Heard "${text}" — say a blood group like "O positive".`, "warn");
    });
    run();
  },
};

function voiceSearch(cb) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast("Voice search not supported on this browser.", "warn");
  const rec = new SR(); rec.lang = "en-US"; rec.interimResults = false;
  toast("Listening… say a blood group.", "info");
  rec.onresult = (e) => cb(e.results[0][0].transcript);
  rec.onerror = () => toast("Couldn't hear you. Try again.", "error");
  rec.start();
}

/* ---- Download center ---- */
const downloadCenter = {
  html: () => `
    <div class="grid gap-4 md:grid-cols-3" data-aos="fade-up">
      ${dlCard("bi-people-fill", "Donors", "Export all donor records", "donors")}
      ${dlCard("bi-hospital-fill", "Hospitals", "Export hospital directory", "hospitals")}
      ${dlCard("bi-clipboard-pulse", "Requests", "Export blood requests", "requests")}
    </div>
    <p class="text-sm text-muted mt-6"><i class="bi bi-info-circle"></i> Need a single donor's ID card, QR or certificate as PNG/PDF? Open any donor profile and use the download buttons there.</p>`,
  mount(root) {
    root.querySelectorAll("[data-export]").forEach((b) => b.onclick = () => {
      const key = b.dataset.export;
      const cols = {
        donors: [{ label: "ID", key: "id" }, { label: "Name", key: "name" }, { label: "Group", key: "group" }, { label: "Phone", key: "phone" }, { label: "District", key: "district" }, { label: "Upazila", key: "upazila" }, { label: "Available", get: (d) => (d.available ? "Yes" : "No") }, { label: "Donations", key: "donations" }],
        hospitals: [{ label: "Name", key: "name" }, { label: "Type", key: "type" }, { label: "District", key: "district" }, { label: "Phone", key: "phone" }, { label: "Beds", key: "beds" }],
        requests: [{ label: "ID", key: "id" }, { label: "Patient", key: "patient" }, { label: "Group", key: "group" }, { label: "Units", key: "units" }, { label: "Urgency", key: "urgency" }, { label: "Hospital", key: "hospital" }, { label: "Status", key: "status" }],
      };
      downloadCSV(`${key}.csv`, db.all(key), cols[key]);
    });
  },
};
function dlCard(icon, title, sub, key) {
  return `<div class="card card-hover p-6 text-center"><span class="w-12 h-12 mx-auto rounded-xl grid place-items-center bg-brand/10 text-brand text-2xl"><i class="bi ${icon}"></i></span><h3 class="font-bold mt-3">${title}</h3><p class="text-sm text-muted mt-1">${sub}</p><button class="btn btn-primary btn-sm mt-4" data-export="${key}"><i class="bi bi-filetype-csv"></i> Download CSV</button></div>`;
}
