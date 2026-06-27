/* =========================================================================
   Blood domain data: groups, donate/receive compatibility matrix, national
   emergency numbers and donation eligibility rules.
   ========================================================================= */

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

/* Who each group can DONATE red cells to. */
export const CAN_DONATE_TO = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};

/* Who each group can RECEIVE red cells from. */
export const CAN_RECEIVE_FROM = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
};

export function compatibility(group) {
  return {
    donateTo: CAN_DONATE_TO[group] || [],
    receiveFrom: CAN_RECEIVE_FROM[group] || [],
  };
}

export function canDonate(donorGroup, recipientGroup) {
  return (CAN_DONATE_TO[donorGroup] || []).includes(recipientGroup);
}

/* Tailwind classes for colour-coding each group consistently. */
export const GROUP_COLOR = {
  "A+": "bg-rose-500", "A-": "bg-rose-700",
  "B+": "bg-sky-500", "B-": "bg-sky-700",
  "AB+": "bg-violet-500", "AB-": "bg-violet-700",
  "O+": "bg-emerald-500", "O-": "bg-emerald-700",
};

export const NATIONAL_EMERGENCY = [
  { name: "National Emergency", number: "999", icon: "bi-shield-exclamation" },
  { name: "Ambulance (Govt.)", number: "16263", icon: "bi-truck-front" },
  { name: "Fire Service", number: "102", icon: "bi-fire" },
  { name: "Police", number: "100", icon: "bi-person-badge" },
  { name: "Quantum Blood Bank", number: "01714-010869", icon: "bi-droplet" },
  { name: "Sandhani (Dhaka)", number: "01670-005566", icon: "bi-droplet-half" },
  { name: "Red Crescent BD", number: "01811-458524", icon: "bi-heart-pulse" },
  { name: "Women & Children Helpline", number: "109", icon: "bi-people" },
];

/* Donation eligibility rules (whole blood). */
export const ELIGIBILITY = {
  minAge: 18,
  maxAge: 60,
  minWeightKg: 50,
  maleIntervalDays: 90,   // ~3 months
  femaleIntervalDays: 120, // ~4 months
};

export function eligibility({ age, weight, gender, lastDonation }) {
  const reasons = [];
  age = Number(age); weight = Number(weight);
  if (!age || age < ELIGIBILITY.minAge) reasons.push(`Must be at least ${ELIGIBILITY.minAge} years old.`);
  if (age > ELIGIBILITY.maxAge) reasons.push(`Age above ${ELIGIBILITY.maxAge} typically requires physician clearance.`);
  if (!weight || weight < ELIGIBILITY.minWeightKg) reasons.push(`Must weigh at least ${ELIGIBILITY.minWeightKg} kg.`);

  let nextDate = null;
  if (lastDonation) {
    const interval = gender === "Female" ? ELIGIBILITY.femaleIntervalDays : ELIGIBILITY.maleIntervalDays;
    const next = new Date(lastDonation);
    next.setDate(next.getDate() + interval);
    nextDate = next;
    if (next > new Date()) {
      reasons.push(`Must wait until ${next.toLocaleDateString()} since your last donation.`);
    }
  }
  return { eligible: reasons.length === 0, reasons, nextDate };
}
