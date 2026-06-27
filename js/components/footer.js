/* Site footer with quick links, emergency numbers and PWA install CTA. */
import { NATIONAL_EMERGENCY } from "../data/blood.js";
import { promptInstall } from "../lib/pwa.js";

export function renderFooter() {
  const host = document.getElementById("footer");
  host.innerHTML = `
  <div class="border-t border-line mt-10 bg-surface">
    <div class="container-app py-12 grid gap-8 md:grid-cols-4">
      <div>
        <div class="flex items-center gap-2 mb-3">
          <span class="w-9 h-9 rounded-xl grid place-items-center text-white text-lg" style="background:linear-gradient(135deg,#f43f5e,#be123c)"><i class="bi bi-droplet-fill"></i></span>
          <span class="font-extrabold">Gaibandha Blood Bank</span>
        </div>
        <p class="text-sm text-muted">A voluntary, non-profit community platform connecting blood donors, patients, hospitals and volunteers across Gaibandha and Bangladesh.</p>
        <button class="btn btn-primary btn-sm mt-4" data-foot-install><i class="bi bi-download"></i> Install App</button>
      </div>
      <div>
        <h4 class="font-bold mb-3">Explore</h4>
        <ul class="space-y-2 text-sm text-muted">
          <li><a href="#/find-blood" class="hover:text-brand">Find Blood</a></li>
          <li><a href="#/find-donor" class="hover:text-brand">Find Donor</a></li>
          <li><a href="#/become-donor" class="hover:text-brand">Become a Donor</a></li>
          <li><a href="#/volunteer" class="hover:text-brand">Volunteer</a></li>
          <li><a href="#/camps" class="hover:text-brand">Donation Camps</a></li>
        </ul>
      </div>
      <div>
        <h4 class="font-bold mb-3">Resources</h4>
        <ul class="space-y-2 text-sm text-muted">
          <li><a href="#/tools" class="hover:text-brand">Eligibility & BMI</a></li>
          <li><a href="#/tools" class="hover:text-brand">Compatibility Chart</a></li>
          <li><a href="#/tips" class="hover:text-brand">Health Tips</a></li>
          <li><a href="#/news" class="hover:text-brand">News</a></li>
          <li><a href="#/about" class="hover:text-brand">About & FAQ</a></li>
        </ul>
      </div>
      <div>
        <h4 class="font-bold mb-3">Emergency Numbers</h4>
        <ul class="space-y-2 text-sm">
          ${NATIONAL_EMERGENCY.slice(0, 4).map((e) => `<li><a href="tel:${e.number.replace(/[^0-9+]/g, "")}" class="flex items-center gap-2 text-muted hover:text-brand"><i class="bi ${e.icon}"></i> ${e.name}: <b class="text-ink">${e.number}</b></a></li>`).join("")}
        </ul>
      </div>
    </div>
    <div class="border-t border-line">
      <div class="container-app py-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span>© ${new Date().getFullYear()} Gaibandha District Blood Bank. All rights reserved.</span>
        <span class="flex items-center gap-3">
          <a href="#/about" class="hover:text-brand">Privacy</a>
          <a href="#/about" class="hover:text-brand">Terms</a>
          <span class="flex items-center gap-1"><i class="bi bi-heart-fill text-brand"></i> Made for Bangladesh</span>
        </span>
      </div>
    </div>
  </div>`;
  host.querySelector("[data-foot-install]").onclick = promptInstall;
}
