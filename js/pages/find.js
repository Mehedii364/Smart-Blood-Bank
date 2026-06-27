/* =========================================================================
   Smart donor search — instant filtering by group, location, availability,
   gender, age, verification, plus sorting. Shared by Find Blood / Find Donor.
   ========================================================================= */
import { db } from "../lib/db.js";
import { BLOOD_GROUPS, CAN_DONATE_TO } from "../data/blood.js";
import { DIVISIONS, districtsOf, upazilasOf } from "../data/bd-geo.js";
import { esc, debounce, downloadCSV } from "../lib/utils.js";
import { pageHeader, emptyState, skeletonCards, reveal } from "../lib/ui.js";
import { donorCard } from "../components/cards.js";

export function findDonor({ query }) {
  return render({ query, mode: "donor" });
}
export function findBlood({ query }) {
  return render({ query, mode: "blood" });
}

function render({ query, mode }) {
  const isBlood = mode === "blood";
  const html = `
  <div class="container-app section">
    ${pageHeader({
      eyebrow: isBlood ? "Find Blood" : "Find Donor",
      title: isBlood ? "Find available blood" : "Find a blood donor",
      subtitle: isBlood
        ? "Search donors whose blood is compatible with the recipient and ready to donate now."
        : "Filter thousands of verified donors by group, location and availability — results update instantly.",
      action: `<button class="btn btn-ghost" id="export-csv"><i class="bi bi-filetype-csv"></i> Export CSV</button>`,
    })}

    <div class="grid lg:grid-cols-[280px_1fr] gap-6">
      <!-- filters -->
      <aside class="card p-5 h-max lg:sticky lg:top-20" data-aos="fade-right">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-bold">Filters</h3>
          <button class="text-sm text-brand" id="reset-filters">Reset</button>
        </div>
        <div class="space-y-4">
          <div class="field"><label class="label">${isBlood ? "Recipient blood group" : "Blood group"}</label>
            <select class="select" id="f-group"><option value="">${isBlood ? "Any" : "Any group"}</option>${BLOOD_GROUPS.map((g) => `<option>${g}</option>`).join("")}</select>
            ${isBlood ? `<p class="text-[11px] text-muted">Shows compatible donors.</p>` : ""}
          </div>
          <div class="field"><label class="label">Search name / phone</label><input class="input" id="f-q" placeholder="Type to search…" /></div>
          <div class="field"><label class="label">Division</label><select class="select" id="f-division"><option value="">All</option>${DIVISIONS.map((d) => `<option>${d}</option>`).join("")}</select></div>
          <div class="field"><label class="label">District</label><select class="select" id="f-district"><option value="">All</option></select></div>
          <div class="field"><label class="label">Upazila</label><select class="select" id="f-upazila"><option value="">All</option></select></div>
          <div class="field"><label class="label">Gender</label><select class="select" id="f-gender"><option value="">All</option><option>Male</option><option>Female</option></select></div>
          <div class="grid grid-cols-2 gap-2">
            <div class="field"><label class="label">Min age</label><input class="input" id="f-agemin" type="number" min="18" max="60" placeholder="18" /></div>
            <div class="field"><label class="label">Max age</label><input class="input" id="f-agemax" type="number" min="18" max="60" placeholder="60" /></div>
          </div>
          <label class="flex items-center gap-2 text-sm font-medium"><input type="checkbox" id="f-available" class="w-4 h-4 accent-rose-600" ${isBlood ? "checked" : ""}/> Available now</label>
          <label class="flex items-center gap-2 text-sm font-medium"><input type="checkbox" id="f-verified" class="w-4 h-4 accent-rose-600"/> Verified only</label>
          <div class="field"><label class="label">Sort by</label>
            <select class="select" id="f-sort">
              <option value="recent">Recent activity</option>
              <option value="rating">Highest rating</option>
              <option value="donations">Most donations</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>
      </aside>

      <!-- results -->
      <div>
        <div class="flex items-center justify-between mb-4">
          <p class="text-sm text-muted" id="result-count">Loading…</p>
          <div class="flex gap-2 overflow-x-auto pb-1" id="quick-groups">
            ${BLOOD_GROUPS.map((g) => `<button class="chip" data-group="${g}">${g}</button>`).join("")}
          </div>
        </div>
        <div id="results">${skeletonCards(6)}</div>
      </div>
    </div>
  </div>`;

  return {
    html,
    mount() {
      const get = (id) => document.getElementById(id);
      const state = {
        group: query.group || "", q: query.q || "", division: query.division || "",
        district: "", upazila: "", gender: "", ageMin: "", ageMax: "",
        available: isBlood, verified: false, sort: "recent",
      };
      // preset group from query
      if (state.group) get("f-group").value = state.group;
      if (state.q) get("f-q").value = state.q;
      if (state.division) { get("f-division").value = state.division; fillDistricts(state.division); }

      function fillDistricts(div) {
        get("f-district").innerHTML = `<option value="">All</option>` + (div ? districtsOf(div) : []).map((d) => `<option>${d}</option>`).join("");
        get("f-upazila").innerHTML = `<option value="">All</option>`;
      }
      function fillUpazilas(dis) {
        get("f-upazila").innerHTML = `<option value="">All</option>` + (dis ? upazilasOf(dis) : []).map((u) => `<option>${esc(u)}</option>`).join("");
      }

      function collect() {
        state.group = get("f-group").value;
        state.q = get("f-q").value.trim().toLowerCase();
        state.division = get("f-division").value;
        state.district = get("f-district").value;
        state.upazila = get("f-upazila").value;
        state.gender = get("f-gender").value;
        state.ageMin = get("f-agemin").value;
        state.ageMax = get("f-agemax").value;
        state.available = get("f-available").checked;
        state.verified = get("f-verified").checked;
        state.sort = get("f-sort").value;
      }

      function apply() {
        collect();
        let list = db.all("donors");
        if (state.group) {
          if (isBlood) { const ok = new Set(); Object.entries(CAN_DONATE_TO).forEach(([dg, tos]) => { if (tos.includes(state.group)) ok.add(dg); }); list = list.filter((d) => ok.has(d.group)); }
          else list = list.filter((d) => d.group === state.group);
        }
        if (state.q) list = list.filter((d) => (d.name + " " + d.phone + " " + d.upazila + " " + d.district).toLowerCase().includes(state.q));
        if (state.division) list = list.filter((d) => d.division === state.division);
        if (state.district) list = list.filter((d) => d.district === state.district);
        if (state.upazila) list = list.filter((d) => d.upazila === state.upazila);
        if (state.gender) list = list.filter((d) => d.gender === state.gender);
        if (state.ageMin) list = list.filter((d) => d.age >= Number(state.ageMin));
        if (state.ageMax) list = list.filter((d) => d.age <= Number(state.ageMax));
        if (state.available) list = list.filter((d) => d.available);
        if (state.verified) list = list.filter((d) => d.verified);

        const sorters = {
          recent: (a, b) => new Date(b.lastDonation || 0) - new Date(a.lastDonation || 0),
          rating: (a, b) => b.rating - a.rating,
          donations: (a, b) => b.donations - a.donations,
          newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        };
        list.sort(sorters[state.sort] || sorters.recent);

        get("result-count").textContent = `${list.length} donor${list.length !== 1 ? "s" : ""} found`;
        get("results").innerHTML = list.length
          ? `<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">${list.map(donorCard).join("")}</div>`
          : emptyState("bi-search", "No donors match your filters", "Try widening your search or resetting the filters.", `<button class="btn btn-ghost" id="empty-reset">Reset filters</button>`);
        document.getElementById("empty-reset")?.addEventListener("click", reset);
        window._lastResults = list;
        // sync quick group chips
        document.querySelectorAll("#quick-groups .chip").forEach((c) => c.classList.toggle("active", c.dataset.group === state.group));
        reveal(document.getElementById("results"));
      }

      function reset() {
        ["f-group", "f-q", "f-division", "f-district", "f-upazila", "f-gender", "f-agemin", "f-agemax", "f-sort"].forEach((id) => (get(id).value = id === "f-sort" ? "recent" : ""));
        get("f-available").checked = isBlood; get("f-verified").checked = false;
        fillDistricts(""); apply();
      }

      const dApply = debounce(apply, 180);
      ["f-group", "f-gender", "f-sort", "f-district", "f-upazila", "f-available", "f-verified"].forEach((id) => get(id).addEventListener("change", apply));
      ["f-q", "f-agemin", "f-agemax"].forEach((id) => get(id).addEventListener("input", dApply));
      get("f-division").addEventListener("change", (e) => { fillDistricts(e.target.value); apply(); });
      get("f-district").addEventListener("change", (e) => { fillUpazilas(e.target.value); apply(); });
      get("reset-filters").onclick = reset;
      document.querySelectorAll("#quick-groups .chip").forEach((c) => c.addEventListener("click", () => {
        get("f-group").value = c.dataset.group === state.group ? "" : c.dataset.group; apply();
      }));
      get("export-csv").onclick = () => downloadCSV("donors.csv", window._lastResults || [], [
        { label: "ID", key: "id" }, { label: "Name", key: "name" }, { label: "Group", key: "group" },
        { label: "Gender", key: "gender" }, { label: "Age", key: "age" }, { label: "Phone", key: "phone" },
        { label: "District", key: "district" }, { label: "Upazila", key: "upazila" },
        { label: "Available", get: (d) => (d.available ? "Yes" : "No") }, { label: "Donations", key: "donations" },
      ]);

      apply();
    },
  };
}
