/* =========================================================================
   Generic helpers: DOM, formatting, toasts, modals, QR, downloads (CSV/PDF/PNG)
   and clipboard/share utilities. No framework — just small composable funcs.
   ========================================================================= */

/* ---- DOM ---- */
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
/** Escape user content before injecting into innerHTML (XSS protection). */
export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---- formatting ---- */
export function timeAgo(date) {
  const d = new Date(date), now = Date.now();
  const s = Math.round((now - d.getTime()) / 1000);
  const u = [["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60]];
  if (s < 60) return "just now";
  for (const [name, secs] of u) {
    const v = Math.floor(s / secs);
    if (v >= 1) return `${v} ${name}${v > 1 ? "s" : ""} ago`;
  }
  return "just now";
}
export function fmtDate(date, opts = { day: "numeric", month: "short", year: "numeric" }) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString(undefined, opts);
}
export function nf(n) { return new Intl.NumberFormat().format(Math.round(n || 0)); }
export function initials(name) { return (name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase(); }

/* deterministic avatar gradient from a name */
export function avatarStyle(name) {
  let h = 0; for (const c of (name || "")) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `background:linear-gradient(135deg,hsl(${h} 70% 55%),hsl(${(h + 40) % 360} 70% 45%));`;
}

/* ---- toasts ---- */
export function toast(message, type = "success", timeout = 3200) {
  const icons = { success: "bi-check-circle-fill", error: "bi-x-circle-fill", info: "bi-info-circle-fill", warn: "bi-exclamation-triangle-fill" };
  const node = el(`<div class="toast ${type}" role="status"><i class="bi ${icons[type] || icons.info}"></i><div>${esc(message)}</div></div>`);
  document.getElementById("toasts").appendChild(node);
  setTimeout(() => { node.style.opacity = "0"; node.style.transform = "translateY(10px)"; setTimeout(() => node.remove(), 250); }, timeout);
}

/* ---- modal ---- */
export function modal({ title = "", body = "", size = "max-w-lg", footer = "" }) {
  const root = document.getElementById("modal-root");
  const overlay = el(`
    <div class="modal-overlay">
      <div class="modal-card card ${size} w-full">
        <div class="flex items-center justify-between p-4 border-b border-line">
          <h3 class="text-lg font-bold">${title}</h3>
          <button class="btn btn-ghost btn-sm" data-close aria-label="Close"><i class="bi bi-x-lg"></i></button>
        </div>
        <div class="p-4" data-body></div>
        ${footer ? `<div class="p-4 border-t border-line flex gap-2 justify-end" data-footer></div>` : ""}
      </div>
    </div>`);
  const bodyWrap = overlay.querySelector("[data-body]");
  if (typeof body === "string") bodyWrap.innerHTML = body; else bodyWrap.appendChild(body);
  if (footer) overlay.querySelector("[data-footer]").innerHTML = footer;
  const close = () => { overlay.remove(); document.body.classList.remove("no-scroll"); };
  overlay.addEventListener("click", (e) => { if (e.target === overlay || e.target.closest("[data-close]")) close(); });
  document.addEventListener("keydown", function onEsc(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", onEsc); } });
  document.body.classList.add("no-scroll");
  root.appendChild(overlay);
  return { overlay, close };
}

export function confirmDialog(message, { okText = "Confirm", danger = false } = {}) {
  return new Promise((resolve) => {
    const { overlay, close } = modal({
      title: "Please confirm",
      body: `<p class="text-muted">${esc(message)}</p>`,
      footer: `<button class="btn btn-ghost" data-no>Cancel</button><button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-yes>${esc(okText)}</button>`,
    });
    overlay.querySelector("[data-no]").onclick = () => { close(); resolve(false); };
    overlay.querySelector("[data-yes]").onclick = () => { close(); resolve(true); };
  });
}

/* ---- QR code (uses qrcodejs global, loaded in index.html) ---- */
export function makeQR(target, text, size = 160) {
  if (typeof QRCode === "undefined") { target.innerHTML = `<div class="text-xs text-muted">QR unavailable offline</div>`; return; }
  target.innerHTML = "";
  // eslint-disable-next-line no-new
  new QRCode(target, { text, width: size, height: size, colorDark: "#0f172a", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
}

/* ---- downloads ---- */
export function download(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
export function toCSV(rows, columns) {
  const head = columns.map((c) => `"${c.label}"`).join(",");
  const body = rows.map((r) => columns.map((c) => `"${String(c.get ? c.get(r) : r[c.key] ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  return head + "\n" + body;
}
export function downloadCSV(filename, rows, columns) {
  download(filename, new Blob(["\uFEFF" + toCSV(rows, columns)], { type: "text/csv;charset=utf-8;" }));
  toast("CSV downloaded");
}
export async function downloadNodeAsPNG(node, filename) {
  if (typeof html2canvas === "undefined") { toast("Image export needs a connection", "warn"); return; }
  const canvas = await html2canvas(node, { backgroundColor: null, scale: 2, useCORS: true });
  canvas.toBlob((b) => { download(filename, b); toast("PNG downloaded"); });
}
export async function downloadNodeAsPDF(node, filename) {
  const jspdf = window.jspdf;
  if (typeof html2canvas === "undefined" || !jspdf) { toast("PDF export needs a connection", "warn"); return; }
  const canvas = await html2canvas(node, { backgroundColor: "#ffffff", scale: 2, useCORS: true });
  const img = canvas.toDataURL("image/png");
  const pdf = new jspdf.jsPDF({ unit: "px", format: [canvas.width, canvas.height] });
  pdf.addImage(img, "PNG", 0, 0, canvas.width, canvas.height);
  pdf.save(filename);
  toast("PDF downloaded");
}

/* ---- share / clipboard ---- */
export async function shareOrCopy({ title, text, url }) {
  try {
    if (navigator.share) { await navigator.share({ title, text, url }); return; }
  } catch (_) { /* user cancelled */ return; }
  try { await navigator.clipboard.writeText(`${text} ${url}`.trim()); toast("Link copied to clipboard", "info"); }
  catch { toast("Could not share", "error"); }
}
export function whatsappShare(text) {
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
}

/* ---- misc ---- */
export function debounce(fn, ms = 250) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
export function star(rating) {
  const full = Math.floor(rating), half = rating - full >= 0.5;
  let s = "";
  for (let i = 0; i < 5; i++) s += `<i class="bi ${i < full ? "bi-star-fill" : i === full && half ? "bi-star-half" : "bi-star"} text-amber-400"></i>`;
  return s;
}
export function validPhoneBD(p) { return /^(\+?880|0)1[3-9]\d{8}$/.test(String(p).replace(/[\s-]/g, "")); }
export function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
