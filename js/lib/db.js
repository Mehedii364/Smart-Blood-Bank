/* =========================================================================
   Local data layer.
   A small repository over localStorage that mimics a document database. It is
   intentionally shaped like Firestore (collections of documents with id/where/
   add/update/remove) so the app can later be pointed at Firebase by swapping
   this module's internals — see js/lib/firebase.js for the adapter contract.

   An offline action queue records writes made while offline so a Background
   Sync can replay them against the remote backend when connectivity returns.
   ========================================================================= */
import { generateDonors, HOSPITALS, AMBULANCES, seedRequests, VOLUNTEERS, seedCamps, NEWS, HEALTH_TIPS } from "../data/seed.js";

const NS = "gbb:";
const COLLECTIONS = ["donors", "requests", "hospitals", "ambulances", "volunteers", "camps", "news", "tips", "notifications", "users", "audit", "queue", "settings"];

function read(key, fallback) {
  try { const v = localStorage.getItem(NS + key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
function write(key, value) {
  localStorage.setItem(NS + key, JSON.stringify(value));
  return value;
}

/* ---- one-time seeding ---- */
export function seedIfEmpty() {
  if (read("__seeded__", false)) return;
  write("donors", generateDonors());
  write("hospitals", HOSPITALS);
  write("ambulances", AMBULANCES);
  write("requests", seedRequests());
  write("volunteers", VOLUNTEERS);
  write("camps", seedCamps());
  write("news", NEWS);
  write("tips", HEALTH_TIPS);
  write("notifications", [
    { id: "NT1", title: "Welcome to Gaibandha Blood Bank", body: "Find donors, request blood and save lives.", time: new Date().toISOString(), read: false, icon: "bi-droplet-fill" },
  ]);
  write("users", []);
  write("audit", []);
  write("queue", []);
  write("settings", { livesSaved: 1240, bloodGivenUnits: 3680 });
  write("__seeded__", true);
}

export function resetData() {
  COLLECTIONS.forEach((c) => localStorage.removeItem(NS + c));
  localStorage.removeItem(NS + "__seeded__");
  seedIfEmpty();
}

function uid(prefix = "") {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ---- generic collection API ---- */
export const db = {
  all(col) { return read(col, []); },
  get(col, id) { return read(col, []).find((x) => x.id === id) || null; },
  where(col, predicate) { return read(col, []).filter(predicate); },
  add(col, doc) {
    const list = read(col, []);
    const record = { id: doc.id || uid(col[0].toUpperCase()), ...doc };
    list.unshift(record);
    write(col, list);
    audit("create", col, record.id);
    return record;
  },
  update(col, id, patch) {
    const list = read(col, []);
    const i = list.findIndex((x) => x.id === id);
    if (i === -1) return null;
    list[i] = { ...list[i], ...patch };
    write(col, list);
    audit("update", col, id);
    return list[i];
  },
  remove(col, id) {
    const list = read(col, []).filter((x) => x.id !== id);
    write(col, list);
    audit("delete", col, id);
    return true;
  },
  set(col, list) { return write(col, list); },
  getSetting(key, fallback) { const s = read("settings", {}); return key in s ? s[key] : fallback; },
  setSetting(key, value) { const s = read("settings", {}); s[key] = value; write("settings", s); },
};

/* ---- audit log ---- */
function audit(action, collection, docId) {
  if (collection === "audit" || collection === "queue") return;
  const log = read("audit", []);
  log.unshift({ id: uid("A"), action, collection, docId, at: new Date().toISOString(), actor: read("currentUser", { name: "guest" })?.name || "guest" });
  write("audit", log.slice(0, 500));
}

/* ---- offline write queue (replayed on Background Sync / reconnect) ---- */
export const queue = {
  enqueue(op) {
    const q = read("queue", []);
    q.push({ id: uid("Q"), at: new Date().toISOString(), ...op });
    write("queue", q);
  },
  all() { return read("queue", []); },
  clear() { write("queue", []); },
  flush() {
    // Local backend: items are already applied locally, so flushing just clears
    // the queue. Against Firebase this is where each op would be re-sent.
    const items = read("queue", []);
    write("queue", []);
    return items;
  },
};

/* ---- derived statistics for dashboards ---- */
export function stats() {
  const donors = db.all("donors");
  const requests = db.all("requests");
  const volunteers = db.all("volunteers");
  const available = donors.filter((d) => d.available);
  const byGroup = {};
  donors.forEach((d) => { byGroup[d.group] = (byGroup[d.group] || 0) + (d.available ? 1 : 0); });
  return {
    totalDonors: donors.length,
    availableDonors: available.length,
    emergencyRequests: requests.filter((r) => r.status === "open" && r.urgency === "Critical").length,
    openRequests: requests.filter((r) => r.status !== "fulfilled").length,
    livesSaved: db.getSetting("livesSaved", 0) + requests.filter((r) => r.status === "fulfilled").length,
    bloodGiven: db.getSetting("bloodGivenUnits", 0),
    volunteerCount: volunteers.length,
    byGroup,
    totalDonations: donors.reduce((a, d) => a + (d.donations || 0), 0),
  };
}
