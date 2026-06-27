/* =========================================================================
   Hospitals & live map. Lists partner hospitals + ambulance services with
   one-tap call and Google Maps directions. The embedded map uses the keyless
   Google Maps embed; swap in the JS Maps API (key) for custom markers/routes.
   ========================================================================= */
import { db } from "../lib/db.js";
import { esc, toast, downloadCSV } from "../lib/utils.js";
import { pageHeader, emptyState, reveal } from "../lib/ui.js";

let userPos = null;

export function hospitals({ query }) {
  const html = `
  <div class="container-app section">
    ${pageHeader({ eyebrow: "Directory", title: "Hospitals & ambulances", subtitle: "Find nearby hospitals with blood banks and 24/7 ambulance services. Tap to call or get directions.",
      action: `<button class="btn btn-ghost" id="locate"><i class="bi bi-geo-alt-fill"></i> Use my location</button>` })}

    <div class="card overflow-hidden mb-6" data-aos="fade-up">
      <iframe id="map" title="Map" width="100%" height="320" style="border:0" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
        src="https://maps.google.com/maps?q=Gaibandha,Bangladesh&z=11&output=embed"></iframe>
    </div>

    <div class="flex flex-wrap gap-2 mb-5" id="h-filters">
      <button class="chip active" data-f="all">All</button>
      <button class="chip" data-f="bloodBank">With blood bank</button>
      <button class="chip" data-f="ambulance">With ambulance</button>
      <button class="chip" data-f="Government">Government</button>
      <button class="chip" data-f="Private">Private</button>
      <span class="flex-1"></span>
      <button class="btn btn-ghost btn-sm" id="export"><i class="bi bi-filetype-csv"></i> Export</button>
    </div>
    <div id="h-results" class="grid gap-4 md:grid-cols-2"></div>

    <h2 class="text-2xl font-bold mt-12 mb-5">Ambulance services</h2>
    <div class="grid gap-4 md:grid-cols-3">
      ${db.all("ambulances").map((a) => `<div class="card card-hover p-5" data-aos="zoom-in">
        <div class="flex items-center gap-3">
          <span class="w-11 h-11 rounded-xl grid place-items-center bg-brand/10 text-brand text-xl"><i class="bi bi-truck-front-fill"></i></span>
          <div class="flex-1 min-w-0"><div class="font-bold truncate">${esc(a.name)}</div><div class="text-xs text-muted">${esc(a.type)} • ${esc(a.upazila)}</div></div>
        </div>
        <a href="tel:${esc(a.phone)}" class="btn btn-primary btn-sm btn-block mt-4"><i class="bi bi-telephone-fill"></i> ${esc(a.phone)}</a>
      </div>`).join("")}
    </div>
  </div>`;

  return {
    html,
    mount() {
      let filter = "all";
      const render = () => {
        let list = db.all("hospitals");
        if (filter === "bloodBank") list = list.filter((h) => h.bloodBank);
        else if (filter === "ambulance") list = list.filter((h) => h.ambulance);
        else if (filter === "Government" || filter === "Private") list = list.filter((h) => h.type === filter);
        document.getElementById("h-results").innerHTML = list.length ? list.map(card).join("") : emptyState("bi-hospital", "No hospitals", "Try a different filter.");
        reveal(document.getElementById("h-results"));
      };
      document.querySelectorAll("#h-filters .chip").forEach((c) => c.onclick = () => {
        document.querySelectorAll("#h-filters .chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active"); filter = c.dataset.f; render();
      });
      document.getElementById("locate").onclick = locate;
      document.getElementById("export").onclick = () => downloadCSV("hospitals.csv", db.all("hospitals"), [
        { label: "Name", key: "name" }, { label: "Type", key: "type" }, { label: "District", key: "district" },
        { label: "Upazila", key: "upazila" }, { label: "Phone", key: "phone" }, { label: "Beds", key: "beds" },
        { label: "Blood bank", get: (h) => (h.bloodBank ? "Yes" : "No") },
      ]);
      render();
    },
  };
}

function card(h) {
  const dir = userPos
    ? `https://www.google.com/maps/dir/${userPos.lat},${userPos.lng}/${h.lat},${h.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${h.lat},${h.lng}`;
  return `<div class="card card-hover p-5" data-aos="fade-up">
    <div class="flex items-start gap-3">
      <span class="w-11 h-11 rounded-xl grid place-items-center bg-brand/10 text-brand text-xl"><i class="bi bi-hospital-fill"></i></span>
      <div class="flex-1 min-w-0">
        <div class="font-bold">${esc(h.name)}</div>
        <div class="text-xs text-muted">${esc(h.address)}</div>
        <div class="flex flex-wrap gap-1.5 mt-2">
          <span class="badge ${h.type === "Government" ? "badge-green" : "badge-slate"}">${esc(h.type)}</span>
          ${h.bloodBank ? `<span class="badge badge-blood">Blood bank</span>` : ""}
          ${h.ambulance ? `<span class="badge badge-amber">Ambulance</span>` : ""}
          <span class="badge badge-slate">${h.beds} beds</span>
        </div>
      </div>
    </div>
    <div class="grid grid-cols-2 gap-2 mt-4">
      <a href="tel:${esc(h.phone)}" class="btn btn-primary btn-sm"><i class="bi bi-telephone-fill"></i> Call</a>
      <a href="${dir}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm"><i class="bi bi-sign-turn-right"></i> Directions</a>
    </div>
  </div>`;
}

function locate() {
  if (!navigator.geolocation) return toast("Geolocation not supported.", "warn");
  toast("Getting your location…", "info");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      document.getElementById("map").src = `https://maps.google.com/maps?q=${userPos.lat},${userPos.lng}&z=13&output=embed`;
      toast("Location found — directions updated.", "success");
      // re-render directions links
      document.querySelectorAll("#h-filters .chip.active")[0]?.click();
    },
    () => toast("Could not get your location. Please allow access.", "error")
  );
}
