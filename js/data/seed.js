/* =========================================================================
   Seed data used to populate local storage on first run so the app is fully
   functional out of the box (donors, hospitals, requests, camps, content).
   Donors are generated deterministically so demos are stable across reloads.
   ========================================================================= */
import { BLOOD_GROUPS } from "./blood.js";

const MALE = ["Rafiqul Islam", "Abdul Karim", "Shamim Ahmed", "Hasan Mahmud", "Jahidul Hasan", "Mizanur Rahman", "Sohel Rana", "Nazmul Huda", "Tariqul Islam", "Mostafizur Rahman", "Anisur Rahman", "Habibur Rahman", "Faruk Hossain", "Kamrul Hasan", "Rasel Ahmed", "Saiful Islam", "Jamal Uddin", "Belal Hossain", "Roni Mia", "Arif Hossain"];
const FEMALE = ["Fatema Akter", "Nasrin Sultana", "Sharmin Akhter", "Taslima Begum", "Rumana Khatun", "Ayesha Siddika", "Sumaiya Islam", "Marufa Yeasmin", "Halima Khatun", "Sabina Yasmin", "Jannatul Ferdous", "Mim Akter", "Lamia Islam", "Rabeya Basri", "Sanjida Akter"];

const UPAZILAS_G = ["Gaibandha Sadar", "Sundarganj", "Gobindaganj", "Palashbari", "Sadullapur", "Phulchhari", "Saghata"];

/* tiny deterministic PRNG so the same donors appear every load */
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function generateDonors() {
  const r = rng(20240607);
  const donors = [];
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const phoneBase = 1700000000;
  const names = [...MALE.map((n) => ["Male", n]), ...FEMALE.map((n) => ["Female", n])];
  names.forEach(([gender, name], i) => {
    const group = pick(BLOOD_GROUPS);
    const donations = Math.floor(r() * 22);
    const lastDays = Math.floor(r() * 200);
    const last = new Date(); last.setDate(last.getDate() - lastDays);
    const verified = r() > 0.35;
    donors.push({
      id: "D" + String(1001 + i),
      name,
      gender,
      group,
      age: 19 + Math.floor(r() * 30),
      weight: 50 + Math.floor(r() * 30),
      phone: "01" + (phoneBase + Math.floor(r() * 8999999) + 1000000),
      email: name.toLowerCase().replace(/[^a-z]+/g, ".") + "@example.com",
      division: "Rangpur",
      district: "Gaibandha",
      upazila: pick(UPAZILAS_G),
      union: "",
      available: lastDays > (gender === "Female" ? 120 : 90) ? r() > 0.25 : r() > 0.7,
      verified,
      donations,
      lastDonation: donations ? last.toISOString() : null,
      rating: Math.round((3.6 + r() * 1.4) * 10) / 10,
      badges: donations >= 15 ? ["Hero", "Gold"] : donations >= 8 ? ["Silver"] : donations >= 3 ? ["Bronze"] : [],
      photo: "",
      bio: "Voluntary blood donor committed to saving lives in Gaibandha.",
      emergencyContact: "01" + (phoneBase + Math.floor(r() * 8999999)),
      createdAt: new Date(Date.now() - Math.floor(r() * 3e10)).toISOString(),
      role: "donor",
    });
  });
  return donors;
}

export const HOSPITALS = [
  { id: "H1", name: "Gaibandha District Sadar Hospital", type: "Government", district: "Gaibandha", upazila: "Gaibandha Sadar", address: "Station Road, Gaibandha", phone: "0541-61222", lat: 25.3287, lng: 89.5285, beds: 250, bloodBank: true, ambulance: true },
  { id: "H2", name: "Gobindaganj Upazila Health Complex", type: "Government", district: "Gaibandha", upazila: "Gobindaganj", address: "Gobindaganj, Gaibandha", phone: "01700-000002", lat: 25.1333, lng: 89.3833, beds: 50, bloodBank: true, ambulance: true },
  { id: "H3", name: "Sundarganj Upazila Health Complex", type: "Government", district: "Gaibandha", upazila: "Sundarganj", address: "Sundarganj, Gaibandha", phone: "01700-000003", lat: 25.5667, lng: 89.5333, beds: 50, bloodBank: false, ambulance: true },
  { id: "H4", name: "Palashbari Upazila Health Complex", type: "Government", district: "Gaibandha", upazila: "Palashbari", address: "Palashbari, Gaibandha", phone: "01700-000004", lat: 25.2667, lng: 89.4167, beds: 50, bloodBank: false, ambulance: true },
  { id: "H5", name: "Islami Bank Community Hospital", type: "Private", district: "Gaibandha", upazila: "Gaibandha Sadar", address: "College Road, Gaibandha", phone: "01700-000005", lat: 25.3300, lng: 89.5300, beds: 80, bloodBank: true, ambulance: true },
  { id: "H6", name: "Rangpur Medical College Hospital", type: "Government", district: "Rangpur", upazila: "Rangpur Sadar", address: "Medical East Gate, Rangpur", phone: "0521-62288", lat: 25.7439, lng: 89.2752, beds: 1000, bloodBank: true, ambulance: true },
];

export const AMBULANCES = [
  { id: "AMB1", name: "Gaibandha Sadar Ambulance", phone: "01700-100001", district: "Gaibandha", upazila: "Gaibandha Sadar", type: "ICU", lat: 25.329, lng: 89.530 },
  { id: "AMB2", name: "Gobindaganj Ambulance Service", phone: "01700-100002", district: "Gaibandha", upazila: "Gobindaganj", type: "Normal", lat: 25.133, lng: 89.383 },
  { id: "AMB3", name: "Red Crescent Ambulance", phone: "01700-100003", district: "Gaibandha", upazila: "Gaibandha Sadar", type: "AC", lat: 25.331, lng: 89.528 },
];

export function seedRequests() {
  const now = Date.now();
  return [
    { id: "R" + (now - 1), patient: "Md. Sohel", group: "O+", units: 2, hospital: "Gaibandha District Sadar Hospital", district: "Gaibandha", upazila: "Gaibandha Sadar", contact: "01711-223344", urgency: "Critical", neededBy: new Date(now + 6 * 36e5).toISOString(), reason: "Road accident — surgery", status: "open", createdAt: new Date(now - 2 * 36e5).toISOString(), accepted: [], timeline: [{ t: new Date(now - 2 * 36e5).toISOString(), label: "Request created" }] },
    { id: "R" + (now - 2), patient: "Rahima Begum", group: "A+", units: 1, hospital: "Islami Bank Community Hospital", district: "Gaibandha", upazila: "Gaibandha Sadar", contact: "01712-556677", urgency: "Urgent", neededBy: new Date(now + 24 * 36e5).toISOString(), reason: "Childbirth (C-section)", status: "in-progress", createdAt: new Date(now - 8 * 36e5).toISOString(), accepted: [{ name: "Hasan Mahmud", phone: "01799-112233" }], timeline: [{ t: new Date(now - 8 * 36e5).toISOString(), label: "Request created" }, { t: new Date(now - 5 * 36e5).toISOString(), label: "Donor matched" }] },
    { id: "R" + (now - 3), patient: "Abdul Mannan", group: "B+", units: 3, hospital: "Rangpur Medical College Hospital", district: "Rangpur", upazila: "Rangpur Sadar", contact: "01713-889900", urgency: "Urgent", neededBy: new Date(now + 48 * 36e5).toISOString(), reason: "Thalassemia — routine transfusion", status: "open", createdAt: new Date(now - 12 * 36e5).toISOString(), accepted: [], timeline: [{ t: new Date(now - 12 * 36e5).toISOString(), label: "Request created" }] },
    { id: "R" + (now - 4), patient: "Nasima Akter", group: "O-", units: 2, hospital: "Gaibandha District Sadar Hospital", district: "Gaibandha", upazila: "Gaibandha Sadar", contact: "01714-001122", urgency: "Normal", neededBy: new Date(now + 72 * 36e5).toISOString(), reason: "Anemia treatment", status: "fulfilled", createdAt: new Date(now - 96 * 36e5).toISOString(), accepted: [{ name: "Sumaiya Islam", phone: "01700-445566" }], timeline: [{ t: new Date(now - 96 * 36e5).toISOString(), label: "Request created" }, { t: new Date(now - 80 * 36e5).toISOString(), label: "Donor matched" }, { t: new Date(now - 70 * 36e5).toISOString(), label: "Blood donated" }, { t: new Date(now - 69 * 36e5).toISOString(), label: "Request fulfilled" }] },
  ];
}

export const VOLUNTEERS = [
  { id: "V1", name: "Tanvir Ahmed", phone: "01700-900001", district: "Gaibandha", upazila: "Gaibandha Sadar", camps: 24, hours: 320, points: 1850, role: "Lead Volunteer" },
  { id: "V2", name: "Sadia Rahman", phone: "01700-900002", district: "Gaibandha", upazila: "Gobindaganj", camps: 18, hours: 240, points: 1420, role: "Camp Coordinator" },
  { id: "V3", name: "Mahin Khan", phone: "01700-900003", district: "Gaibandha", upazila: "Sundarganj", camps: 15, hours: 210, points: 1190, role: "Volunteer" },
  { id: "V4", name: "Rumi Akter", phone: "01700-900004", district: "Gaibandha", upazila: "Palashbari", camps: 12, hours: 165, points: 980, role: "Volunteer" },
  { id: "V5", name: "Imran Hossain", phone: "01700-900005", district: "Gaibandha", upazila: "Saghata", camps: 9, hours: 120, points: 760, role: "Volunteer" },
];

export function seedCamps() {
  const now = Date.now();
  const d = (days) => new Date(now + days * 864e5).toISOString();
  return [
    { id: "C1", title: "Free Blood Donation Camp — Gaibandha Govt. College", date: d(7), time: "9:00 AM – 4:00 PM", venue: "Gaibandha Govt. College Auditorium", district: "Gaibandha", upazila: "Gaibandha Sadar", organizer: "Sandhani & District Blood Bank", target: 200, registered: 87 },
    { id: "C2", title: "World Blood Donor Day Special Camp", date: d(20), time: "10:00 AM – 5:00 PM", venue: "Gobindaganj Pilot High School", district: "Gaibandha", upazila: "Gobindaganj", organizer: "Red Crescent Youth", target: 150, registered: 41 },
    { id: "C3", title: "University Blood Drive", date: d(35), time: "9:30 AM – 3:00 PM", venue: "Begum Rokeya University, Rangpur", district: "Rangpur", upazila: "Rangpur Sadar", organizer: "BRUR Blood Donors Society", target: 300, registered: 120 },
    { id: "C4", title: "Winter Emergency Stock Drive", date: d(-10), time: "9:00 AM – 4:00 PM", venue: "Sundarganj Health Complex", district: "Gaibandha", upazila: "Sundarganj", organizer: "District Blood Bank", target: 100, registered: 100 },
  ];
}

export const NEWS = [
  { id: "N1", title: "District Blood Bank crosses 5,000 registered donors", date: "2026-06-10", tag: "Milestone", excerpt: "Gaibandha District Blood Bank reached a major milestone this month, with more than five thousand verified voluntary donors now on the platform.", body: "Gaibandha District Blood Bank reached a major milestone this month, with more than five thousand verified voluntary donors registered on the platform. Officials credit the new PWA and community volunteers for the surge in registrations. The bank now responds to emergency requests within an average of 22 minutes." },
  { id: "N2", title: "New ICU ambulance added to emergency fleet", date: "2026-05-28", tag: "Service", excerpt: "A fully equipped ICU ambulance has joined the emergency response fleet serving all seven upazilas of Gaibandha.", body: "A fully equipped ICU ambulance has joined the emergency response fleet serving all seven upazilas of Gaibandha district. The vehicle is available 24/7 for critical patients and is integrated with the blood bank's emergency broadcast system." },
  { id: "N3", title: "World Blood Donor Day celebrated across Gaibandha", date: "2026-06-14", tag: "Event", excerpt: "Hundreds of donors turned out for World Blood Donor Day camps held in every upazila of the district.", body: "Hundreds of donors turned out for World Blood Donor Day camps held in every upazila of the district. Volunteers collected a record number of units and honoured the district's top lifetime donors with certificates and digital ID cards." },
];

export const HEALTH_TIPS = [
  { id: "T1", title: "Eat iron-rich foods before donating", icon: "bi-egg-fried", body: "Spinach, red meat, lentils, beans and fortified cereals help maintain healthy haemoglobin so you can donate safely and recover quickly." },
  { id: "T2", title: "Hydrate well", icon: "bi-cup-straw", body: "Drink an extra 500 ml of water before and after donating to keep your blood volume up and reduce dizziness." },
  { id: "T3", title: "Sleep at least 6–8 hours", icon: "bi-moon-stars", body: "A good night's rest before donation keeps your blood pressure stable during and after the process." },
  { id: "T4", title: "Avoid fatty food before donating", icon: "bi-slash-circle", body: "Fatty meals can affect blood tests. Have a light, balanced meal a couple of hours before you donate." },
  { id: "T5", title: "Rest after donation", icon: "bi-emoji-smile", body: "Take a 10–15 minute rest, enjoy a snack and avoid heavy lifting or strenuous exercise for the rest of the day." },
  { id: "T6", title: "Know your eligibility window", icon: "bi-calendar-check", body: "Men can donate every 3 months and women every 4 months. Use the eligibility calculator to find your next safe date." },
];

export const TESTIMONIALS = [
  { name: "Dr. Selina Akter", role: "Gynaecologist, Sadar Hospital", text: "During a postpartum haemorrhage we found two O- donors in under 15 minutes. This platform genuinely saves lives.", avatar: "" },
  { name: "Rakib Hasan", role: "Patient's brother", text: "My brother needed 3 bags of blood at midnight. The emergency broadcast brought donors to the hospital before dawn.", avatar: "" },
  { name: "Mosammat Rina", role: "Regular donor", text: "The digital donor card and reminders make it so easy. I've donated 12 times and feel proud every single time.", avatar: "" },
];

export const FAQ = [
  { q: "Who can donate blood?", a: "Healthy people aged 18–60 weighing at least 50 kg can usually donate. Use our eligibility calculator to check your exact status." },
  { q: "How often can I donate?", a: "Men can donate every 3 months and women every 4 months. The app reminds you when you're eligible again." },
  { q: "Is donating blood safe?", a: "Yes. We use sterile, single-use equipment and your body replaces the donated volume within 24–48 hours." },
  { q: "How do I make an emergency request?", a: "Tap the Emergency Request button, fill in the patient and blood details, and we instantly broadcast it to matching nearby donors." },
  { q: "Is my data secure?", a: "Your data is stored securely and only your contact number is shared with donors you choose to connect with for a request." },
  { q: "Do I need to pay anything?", a: "No. Blood donation and this platform are completely free. We are a voluntary, non-profit community service." },
];
