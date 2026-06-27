/* Digital donor ID card + QR. Rendered to a node so it can be exported to
   PNG/PDF or printed via the download center. */
import { esc, initials, makeQR } from "../lib/utils.js";

export function idCardNode(d) {
  const verifyUrl = `${location.origin}${location.pathname}#/verify/${d.id}`;
  const wrap = document.createElement("div");
  wrap.className = "id-card mx-auto";
  wrap.innerHTML = `
    <div class="ic-head">
      <span class="w-8 h-8 rounded-lg grid place-items-center bg-white/20 text-white"><i class="bi bi-droplet-fill"></i></span>
      <div>
        <div class="font-extrabold text-sm leading-tight">GAIBANDHA BLOOD BANK</div>
        <div class="text-[10px] opacity-80">Digital Donor ID • Every Drop Saves a Life</div>
      </div>
    </div>
    <div class="ic-body">
      <div class="ic-photo grid place-items-center text-2xl font-extrabold">${d.photo ? `<img src="${esc(d.photo)}" class="w-full h-full object-cover rounded-xl"/>` : initials(d.name)}</div>
      <div class="flex-1 min-w-0">
        <div class="text-lg font-extrabold leading-tight truncate">${esc(d.name)}</div>
        <div class="text-xs opacity-90">ID: ${esc(d.id)}</div>
        <div class="mt-2 flex items-center gap-2">
          <span class="text-3xl font-extrabold">${esc(d.group)}</span>
          <span class="text-[11px] leading-tight opacity-90">Blood<br>Group</span>
        </div>
        <div class="text-[11px] opacity-90 mt-1"><i class="bi bi-geo-alt"></i> ${esc(d.upazila)}, ${esc(d.district)}</div>
        <div class="text-[11px] opacity-90"><i class="bi bi-telephone"></i> ${esc(d.phone)}</div>
      </div>
      <div class="bg-white p-1 rounded-lg self-start" data-qr></div>
    </div>
    <div class="ic-foot">
      <span>${d.verified ? "✔ Verified Donor" : "Pending verification"}</span>
      <span>Donations: ${d.donations || 0}</span>
    </div>`;
  // QR renders after the node is attached; defer to next tick
  setTimeout(() => makeQR(wrap.querySelector("[data-qr]"), verifyUrl, 70), 0);
  return wrap;
}
