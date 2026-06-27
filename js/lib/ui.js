/* =========================================================================
   Shared UI builders reused across pages: section headers, empty states,
   skeleton lists, stat cards, animated counters and location <select> wiring.
   ========================================================================= */
import { DIVISIONS, districtsOf, upazilasOf, unionsOf } from "../data/bd-geo.js";
import { esc } from "./utils.js";

export function pageHeader({ eyebrow, title, subtitle, action = "" }) {
  return `
    <div class="flex flex-wrap items-end justify-between gap-4 mb-8" data-aos="fade-up">
      <div>
        ${eyebrow ? `<div class="eyebrow mb-2">${esc(eyebrow)}</div>` : ""}
        <h1 class="h-display text-3xl sm:text-4xl">${title}</h1>
        ${subtitle ? `<p class="text-muted mt-2 max-w-2xl">${subtitle}</p>` : ""}
      </div>
      ${action}
    </div>`;
}

export function emptyState(icon, title, sub = "", action = "") {
  return `
    <div class="text-center py-16 px-4">
      <div class="mx-auto w-16 h-16 rounded-2xl grid place-items-center bg-brand/10 text-brand text-3xl mb-4"><i class="bi ${icon}"></i></div>
      <h3 class="text-lg font-bold">${esc(title)}</h3>
      ${sub ? `<p class="text-muted mt-1 max-w-md mx-auto">${esc(sub)}</p>` : ""}
      ${action ? `<div class="mt-5">${action}</div>` : ""}
    </div>`;
}

export function skeletonCards(n = 6) {
  return `<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${Array.from({ length: n }).map(() => `
    <div class="card p-5">
      <div class="flex items-center gap-3">
        <div class="skeleton w-12 h-12 rounded-full"></div>
        <div class="flex-1"><div class="skeleton h-4 w-2/3 mb-2"></div><div class="skeleton h-3 w-1/3"></div></div>
      </div>
      <div class="skeleton h-3 w-full mt-4"></div>
      <div class="skeleton h-3 w-4/5 mt-2"></div>
    </div>`).join("")}</div>`;
}

export function statCard({ icon, label, value, accent = "brand", suffix = "" }) {
  return `
    <div class="card card-hover p-5" data-aos="zoom-in">
      <div class="flex items-center justify-between">
        <div class="w-11 h-11 rounded-xl grid place-items-center text-xl bg-${accent}/10 text-${accent}"><i class="bi ${icon}"></i></div>
      </div>
      <div class="stat-num mt-3 counter" data-target="${value}">0</div>
      <div class="text-sm text-muted font-medium">${esc(label)}${suffix}</div>
    </div>`;
}

/** Reliably reveal AOS elements. AOS leaves dynamically-injected nodes stuck
 *  at opacity:0 when they're added below the fold; this guarantees they become
 *  visible (with a smooth fade) regardless of scroll position. */
export function reveal(root = document) {
  requestAnimationFrame(() => {
    (root || document).querySelectorAll("[data-aos]:not(.aos-animate)").forEach((e) => e.classList.add("aos-animate"));
  });
}

/** Animate any [data-target] counters within root into view. */
export function animateCounters(root = document) {
  root.querySelectorAll(".counter").forEach((node) => {
    const target = Number(node.dataset.target) || 0;
    const dur = 1100, start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      node.textContent = new Intl.NumberFormat().format(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

/* ---- cascading location selects ---- */
export function locationSelects({ prefix = "loc", required = false, values = {} } = {}) {
  const r = required ? "required" : "";
  return `
    <div class="grid sm:grid-cols-2 gap-3">
      <div class="field"><label class="label">Division</label>
        <select class="select" id="${prefix}-division" ${r}>
          <option value="">Select division</option>
          ${DIVISIONS.map((d) => `<option ${values.division === d ? "selected" : ""}>${d}</option>`).join("")}
        </select></div>
      <div class="field"><label class="label">District</label>
        <select class="select" id="${prefix}-district" ${r}><option value="">Select district</option></select></div>
      <div class="field"><label class="label">Upazila</label>
        <select class="select" id="${prefix}-upazila"><option value="">Select upazila</option></select></div>
      <div class="field"><label class="label">Union <span class="text-muted font-normal">(optional)</span></label>
        <select class="select" id="${prefix}-union"><option value="">Select union</option></select></div>
    </div>`;
}

export function wireLocationSelects(prefix = "loc", values = {}) {
  const div = document.getElementById(`${prefix}-division`);
  const dis = document.getElementById(`${prefix}-district`);
  const upa = document.getElementById(`${prefix}-upazila`);
  const uni = document.getElementById(`${prefix}-union`);
  if (!div) return;
  const fill = (sel, items, selected) => {
    sel.innerHTML = `<option value="">Select</option>` + items.map((i) => `<option ${i === selected ? "selected" : ""}>${esc(i)}</option>`).join("");
  };
  div.onchange = () => { fill(dis, div.value ? districtsOf(div.value) : []); upa.innerHTML = `<option value="">Select</option>`; uni.innerHTML = `<option value="">Select</option>`; };
  dis.onchange = () => { fill(upa, dis.value ? upazilasOf(dis.value) : []); uni.innerHTML = `<option value="">Select</option>`; };
  upa.onchange = () => { fill(uni, (dis.value && upa.value) ? unionsOf(dis.value, upa.value) : []); };
  // preset values
  if (values.division) { div.value = values.division; fill(dis, districtsOf(values.division), values.district); }
  if (values.district) { fill(upa, upazilasOf(values.district), values.upazila); }
  if (values.upazila) { fill(uni, unionsOf(values.district, values.upazila), values.union); }
}
