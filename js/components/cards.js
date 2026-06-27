/* Reusable card renderers for donors and blood requests. */
import { esc, initials, avatarStyle, timeAgo, star } from "../lib/utils.js";

export function donorCard(d) {
  const badge = d.available
    ? `<span class="badge badge-green"><i class="bi bi-check-circle-fill"></i> Available</span>`
    : `<span class="badge badge-slate"><i class="bi bi-clock"></i> Unavailable</span>`;
  return `
  <a href="#/donor/${d.id}" class="card card-hover p-5 block" data-aos="fade-up">
    <div class="flex items-center gap-3">
      <span class="w-12 h-12 rounded-full grid place-items-center text-white font-bold" style="${avatarStyle(d.name)}">${initials(d.name)}</span>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1">
          <span class="font-bold truncate">${esc(d.name)}</span>
          ${d.verified ? `<i class="bi bi-patch-check-fill text-sky-500" title="Verified"></i>` : ""}
        </div>
        <div class="text-xs text-muted truncate"><i class="bi bi-geo-alt"></i> ${esc(d.upazila)}, ${esc(d.district)}</div>
      </div>
      <span class="text-2xl font-extrabold text-brand">${esc(d.group)}</span>
    </div>
    <div class="flex items-center justify-between mt-4 text-sm">
      <span class="flex items-center gap-1">${star(d.rating)}</span>
      <span class="text-muted"><i class="bi bi-droplet-half"></i> ${d.donations} donations</span>
    </div>
    <div class="flex items-center justify-between mt-3">
      ${badge}
      <span class="text-xs text-muted">${d.lastDonation ? "Last: " + timeAgo(d.lastDonation) : "New donor"}</span>
    </div>
  </a>`;
}

const URGENCY = {
  Critical: "badge-blood",
  Urgent: "badge-amber",
  Normal: "badge-slate",
};
const STATUS = {
  open: ["badge-amber", "Open"],
  "in-progress": ["badge-green", "In progress"],
  fulfilled: ["badge-green", "Fulfilled"],
  cancelled: ["badge-slate", "Cancelled"],
};

export function requestCard(r) {
  const [scls, slabel] = STATUS[r.status] || STATUS.open;
  return `
  <a href="#/request/${r.id}" class="card card-hover p-5 block" data-aos="fade-up">
    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <span class="text-2xl font-extrabold text-brand">${esc(r.group)}</span>
          <span class="badge ${URGENCY[r.urgency] || "badge-slate"}">${esc(r.urgency)}</span>
        </div>
        <div class="font-bold mt-1">${esc(r.units)} unit${r.units > 1 ? "s" : ""} needed</div>
      </div>
      <span class="badge ${scls}">${slabel}</span>
    </div>
    <div class="text-sm text-muted mt-3 space-y-1">
      <div class="line-clamp-2"><i class="bi bi-person"></i> ${esc(r.patient)} — ${esc(r.reason)}</div>
      <div><i class="bi bi-hospital"></i> ${esc(r.hospital)}</div>
      <div><i class="bi bi-geo-alt"></i> ${esc(r.upazila)}, ${esc(r.district)}</div>
    </div>
    <div class="flex items-center justify-between mt-3 text-xs text-muted">
      <span><i class="bi bi-clock-history"></i> ${timeAgo(r.createdAt)}</span>
      <span class="text-brand font-semibold">View &amp; respond <i class="bi bi-arrow-right"></i></span>
    </div>
  </a>`;
}
