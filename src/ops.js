// Demo data and rules for the ops console. Every merchant, person and amount here is made up.
export const USERS = [
  { id: "sara", name: "Sara H.", role: "agent", title: "Ops agent" },
  { id: "omar", name: "Omar F.", role: "agent", title: "Ops agent" },
  { id: "lina", name: "Lina M.", role: "lead", title: "Compliance lead" },
];
export const PAYOUT_LIMIT = 25000; // example rule: cash-outs at or above this need a compliance lead who didn't raise them
export const RESTRICTED = ["Crypto exchange", "Money transfer"];

const day = 86400000;
export function seed(now = Date.now()) {
  return {
    merchants: [
      { id: "M-2201", name: "Bloom & Batter", legal: "Bloom & Batter", kind: "Freelancer", category: "Home bakery", emirate: "Dubai",
        licenceExpires: now + 12 * day, web: "instagram.com/bloomandbatter (demo)", domainAgeDays: null, monthly: 18000, applied: now - 2 * 3600e3, status: "pending" },
      { id: "M-2202", name: "Noor Atelier", legal: "Al Noor Tailoring LLC", kind: "Business", category: "Tailoring", emirate: "Sharjah",
        licenceExpires: now + 300 * day, web: "nooratelier.example", domainAgeDays: 1400, monthly: 42000, applied: now - 5 * 3600e3, status: "pending" },
      { id: "M-2203", name: "Swift Gadgets", legal: "Swift Gadgets Trading", kind: "Business", category: "Electronics resale", emirate: "Dubai",
        licenceExpires: now + 340 * day, web: "swiftgadgets.example", domainAgeDays: 61, monthly: 420000, applied: now - 26 * 3600e3, status: "pending" },
      { id: "M-2204", name: "Coastline Yoga", legal: "Coastline Yoga Studio", kind: "Business", category: "Fitness", emirate: "Abu Dhabi",
        licenceExpires: now + 210 * day, web: "coastlineyoga.example", domainAgeDays: 900, monthly: 35000, applied: now - 30 * 3600e3, status: "pending" },
      { id: "M-2205", name: "GoldLine OTC", legal: "GoldLine Digital Assets", kind: "Business", category: "Crypto exchange", emirate: "Dubai",
        licenceExpires: now + 180 * day, web: "goldline.example", domainAgeDays: 220, monthly: 1500000, applied: now - 50 * 3600e3, status: "pending" },
      { id: "M-2206", name: "Mira Henna", legal: "Mira Henna", kind: "Freelancer", category: "Beauty", emirate: "Ajman",
        licenceExpires: now + 90 * day, web: "instagram.com/mirahenna (demo)", domainAgeDays: null, monthly: 9000, applied: now - 3 * day, status: "pending" },
      { id: "M-2207", name: "Desert Drift Tours", legal: "Desert Drift Tours LLC", kind: "Business", category: "Tours", emirate: "Dubai",
        licenceExpires: now + 400 * day, web: "desertdrift.example", domainAgeDays: 9, monthly: 60000, applied: now - 4 * day, status: "pending" },
    ],
    payouts: [
      { id: "P-1042", merchant: "Coastline Yoga", amount: 3450, iban: "AE07 •••• 4410", raisedBy: "omar", status: "pending", at: now - 40 * 60e3 },
      { id: "P-1043", merchant: "Swift Gadgets", amount: 61200, iban: "AE21 •••• 0093", raisedBy: "omar", status: "pending", at: now - 95 * 60e3 },
      { id: "P-1044", merchant: "Bloom & Batter", amount: 1980, iban: "AE55 •••• 7128", raisedBy: "sara", status: "pending", at: now - 3 * 3600e3 },
      { id: "P-1045", merchant: "Desert Drift Tours", amount: 27500, iban: "AE90 •••• 3301", raisedBy: "lina", status: "pending", at: now - 5 * 3600e3 },
    ],
    log: [],
  };
}

// Each check returns why a human should look twice. "high" means only a compliance lead can approve.
export function signals(m, now = Date.now()) {
  const s = [];
  const days = Math.round((m.licenceExpires - now) / day);
  if (days < 30) s.push({ level: "warn", text: `Licence expires in ${days} days`, rule: "Licence must be valid for 30+ days at approval" });
  if (!m.legal.toLowerCase().includes(m.name.toLowerCase()))
    s.push({ level: "warn", text: `Trading name differs from licence ("${m.legal}")`, rule: "Names that don't match get a second look" });
  if (RESTRICTED.includes(m.category)) s.push({ level: "high", text: `${m.category} is a restricted category`, rule: "Restricted categories need a compliance lead" });
  if (m.domainAgeDays !== null && m.domainAgeDays < 30) s.push({ level: "warn", text: `Website is ${m.domainAgeDays} days old`, rule: "Very new websites get a second look" });
  if (m.monthly >= 250000 && (m.domainAgeDays ?? 0) < 180) s.push({ level: "high", text: `Expects AED ${m.monthly.toLocaleString("en-US")} a month from a young business`, rule: "Big volume from a new business needs a compliance lead" });
  return s;
}

export function can(user, action, item, now) {
  if (action === "approveMerchant") {
    const high = signals(item, now).some((x) => x.level === "high");
    if (high && user.role !== "lead") return [false, "This one has a red flag, so only a compliance lead can approve it. Escalate instead."];
    return [true];
  }
  if (action === "releasePayout") {
    if (item.amount < PAYOUT_LIMIT) return [true];
    if (user.role !== "lead") return [false, `Cash-outs of AED ${PAYOUT_LIMIT.toLocaleString("en-US")} or more need a compliance lead.`];
    if (item.raisedBy === user.id) return [false, "You raised this cash-out, so someone else has to approve it."];
    return [true];
  }
  return [true];
}

export const aed = (n) => `AED ${n.toLocaleString("en-US")}`;
export const ago = (t, now) => {
  const m = Math.round((now - t) / 60e3);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
};
