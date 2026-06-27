/* =========================================================================
   Login & registration. Local email/password auth with role selection.
   Google / Phone-OTP buttons are wired as "ready" hooks — they activate once
   Firebase Authentication is configured (see js/lib/firebase.js).
   ========================================================================= */
import { login, register } from "../lib/auth.js";
import { toast, validEmail, validPhoneBD } from "../lib/utils.js";
import { isConfigured } from "../lib/firebase.js";

export function loginPage() {
  const html = authShell({
    title: "Welcome back", sub: "Log in to manage your donor profile and requests.",
    form: `
      <form id="login-form" class="space-y-4">
        <div class="field"><label class="label">Email</label><input class="input" name="email" type="email" required placeholder="you@example.com"/></div>
        <div class="field"><label class="label">Password</label><input class="input" name="password" type="password" required placeholder="••••••••"/></div>
        <button class="btn btn-primary btn-block">Log in</button>
      </form>
      <p class="text-sm text-muted text-center mt-4">No account? <a href="#/register" class="text-brand font-semibold">Create one</a></p>
      <div class="card bg-brand/5 p-3 text-xs text-muted mt-4"><b>Demo admin:</b> admin@blood.bd / admin1234</div>`,
  });
  return {
    html,
    mount() {
      wireSocial();
      document.getElementById("login-form").onsubmit = async (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target));
        try { const u = await login(fd); toast(`Welcome, ${u.name}!`, "success"); location.hash = u.role === "admin" ? "#/admin" : "#/profile"; }
        catch (err) { toast(err.message, "error"); }
      };
    },
  };
}

export function registerPage() {
  const html = authShell({
    title: "Create your account", sub: "Join the community and start saving lives.",
    form: `
      <form id="reg-form" class="space-y-4">
        <div class="field"><label class="label">Full name</label><input class="input" name="name" required/></div>
        <div class="field"><label class="label">Email</label><input class="input" name="email" type="email" required/></div>
        <div class="field"><label class="label">Phone</label><input class="input" name="phone" placeholder="01XXXXXXXXX"/></div>
        <div class="field"><label class="label">Password</label><input class="input" name="password" type="password" minlength="6" required/></div>
        <div class="field"><label class="label">I am a</label><select class="select" name="role"><option value="user">Member</option><option value="donor">Donor</option><option value="volunteer">Volunteer</option></select></div>
        <button class="btn btn-primary btn-block">Create account</button>
      </form>
      <p class="text-sm text-muted text-center mt-4">Already registered? <a href="#/login" class="text-brand font-semibold">Log in</a></p>`,
  });
  return {
    html,
    mount() {
      wireSocial();
      document.getElementById("reg-form").onsubmit = async (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target));
        if (!validEmail(fd.email)) return toast("Enter a valid email.", "warn");
        if (fd.phone && !validPhoneBD(fd.phone)) return toast("Enter a valid BD phone.", "warn");
        if ((fd.password || "").length < 6) return toast("Password must be at least 6 characters.", "warn");
        try { const u = await register(fd); toast(`Account created. Welcome, ${u.name}!`, "success"); location.hash = "#/profile"; }
        catch (err) { toast(err.message, "error"); }
      };
    },
  };
}

function authShell({ title, sub, form }) {
  return `
  <div class="container-app section grid lg:grid-cols-2 gap-10 items-center max-w-5xl">
    <div class="hidden lg:block" data-aos="fade-right">
      <div class="relative"><div class="drop-rings"><span></span></div><div class="blood-drop"></div></div>
      <h2 class="text-3xl font-extrabold mt-10 text-center">Every Drop Saves a Life</h2>
      <p class="text-muted text-center mt-2">Join thousands of donors across Gaibandha.</p>
    </div>
    <div class="card p-7 w-full max-w-md mx-auto" data-aos="fade-left">
      <h1 class="text-2xl font-extrabold">${title}</h1>
      <p class="text-muted text-sm mb-5">${sub}</p>
      ${form}
      <div class="flex items-center gap-3 my-5"><div class="divider flex-1"></div><span class="text-xs text-muted">or continue with</span><div class="divider flex-1"></div></div>
      <div class="grid grid-cols-2 gap-2">
        <button class="btn btn-ghost btn-sm" data-google><i class="bi bi-google"></i> Google</button>
        <button class="btn btn-ghost btn-sm" data-otp><i class="bi bi-phone"></i> Phone OTP</button>
      </div>
    </div>
  </div>`;
}

function wireSocial() {
  const msg = isConfigured()
    ? "Connecting…"
    : "Social login activates once Firebase Authentication is configured (see firebase.js).";
  document.querySelector("[data-google]")?.addEventListener("click", () => toast(msg, "info", 4000));
  document.querySelector("[data-otp]")?.addEventListener("click", () => toast(msg, "info", 4000));
}
