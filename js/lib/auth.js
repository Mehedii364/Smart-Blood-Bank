/* =========================================================================
   Authentication (local, role-based).
   Mirrors a Firebase Auth surface (register / login / logout / current user)
   so it can be swapped for Firebase Authentication later. Passwords are hashed
   with SHA-256 before storage — never stored or logged in plain text.

   Roles: "admin" | "donor" | "volunteer" | "user".
   A default admin (admin@blood.bd / admin1234) is provisioned for demo/admin
   access; change credentials in production.
   ========================================================================= */
import { db } from "./db.js";
import { setUser, getUser } from "./store.js";

async function hash(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function ensureAdmin() {
  const users = db.all("users");
  if (!users.some((u) => u.role === "admin")) {
    db.add("users", {
      id: "U-admin", name: "System Admin", email: "admin@blood.bd",
      phone: "01700-000000", role: "admin", pass: await hash("admin1234"),
      createdAt: new Date().toISOString(),
    });
  }
}

export async function register({ name, email, phone, password, role = "user" }) {
  email = (email || "").toLowerCase().trim();
  if (db.all("users").some((u) => u.email === email)) throw new Error("An account with this email already exists.");
  const user = db.add("users", {
    name, email, phone, role, pass: await hash(password), createdAt: new Date().toISOString(),
  });
  const safe = sanitize(user); setUser(safe); return safe;
}

export async function login({ email, password }) {
  email = (email || "").toLowerCase().trim();
  const user = db.all("users").find((u) => u.email === email);
  if (!user || user.pass !== (await hash(password))) throw new Error("Invalid email or password.");
  const safe = sanitize(user); setUser(safe); return safe;
}

export function logout() { setUser(null); }
export function currentUser() { return getUser(); }
export function isAdmin() { return getUser()?.role === "admin"; }
export function requireRole(role) { const u = getUser(); return u && (u.role === role || u.role === "admin"); }

function sanitize(u) { const { pass, ...rest } = u; return rest; }
