/* =========================================================================
   Hash-based SPA router. Supports path params (e.g. #/donor/:id), query
   strings, scroll restoration, a 404 fallback and route-change events.
   ========================================================================= */
import { bus } from "./store.js";

const routes = [];
let notFound = () => "<div class='container-app section'>Not found</div>";

export function route(pattern, handler, meta = {}) {
  // "/donor/:id" -> regex with named groups
  const keys = [];
  const rx = new RegExp("^" + pattern.replace(/:[^/]+/g, (m) => { keys.push(m.slice(1)); return "([^/]+)"; }) + "$");
  routes.push({ rx, keys, handler, meta, pattern });
}
export function setNotFound(fn) { notFound = fn; }

export function navigate(path) {
  if (location.hash === "#" + path) { handle(); return; }
  location.hash = path;
}

function parse() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [path, queryStr = ""] = raw.split("?");
  const query = Object.fromEntries(new URLSearchParams(queryStr));
  return { path: path || "/", query };
}

let current = null;
async function handle() {
  const { path, query } = parse();
  const outlet = document.getElementById("main");
  let matched = null, params = {};
  for (const r of routes) {
    const m = r.rx.exec(path);
    if (m) { matched = r; r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1]))); break; }
  }
  current = { path, query, params, meta: matched?.meta || {} };
  bus.emit("route:before", current);

  outlet.classList.add("opacity-0");
  let html;
  try {
    html = matched ? await matched.handler({ params, query }) : notFound();
  } catch (err) {
    console.error("Route handler error:", err);
    html = `<div class="container-app section text-center"><h2 class="text-2xl font-bold mb-2">Something went wrong</h2><p class="text-muted">${err.message}</p></div>`;
  }

  let mount = null;
  if (html && typeof html === "object" && "html" in html) { mount = html.mount; html = html.html; }

  if (typeof html === "string") outlet.innerHTML = html;
  else if (html instanceof Node) { outlet.innerHTML = ""; outlet.appendChild(html); }

  requestAnimationFrame(() => outlet.classList.remove("opacity-0"));
  if (typeof mount === "function") { try { mount(outlet); } catch (e) { console.error("mount error", e); } }
  window.scrollTo({ top: 0, behavior: "instant" in document.documentElement.style ? "instant" : "auto" });
  bus.emit("route:after", current);
}

export function getRoute() { return current; }
export function startRouter() {
  window.addEventListener("hashchange", handle);
  window.addEventListener("load", handle);
  if (document.readyState === "complete") handle();
}
