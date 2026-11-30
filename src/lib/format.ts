const ugx = new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 });

/** 620000 → "UGX 620,000" */
export function formatUGX(amount: number | string | null | undefined) {
  if (amount === null || amount === undefined || amount === "") return "—";
  return `UGX ${ugx.format(Number(amount))}`;
}

/** Ugandan districts we have agents in. Free text is still allowed. */
export const DISTRICTS = [
  "Kampala",
  "Wakiso",
  "Mukono",
  "Jinja",
  "Mbarara",
  "Gulu",
  "Mbale",
  "Masaka",
  "Fort Portal",
  "Arua",
  "Lira",
  "Soroti",
  "Other",
];

// MTN Uganda numbers are 076, 077 and 078. Airtel is not accepted on this form.
const MTN_LOCAL = /^7[678]\d{7}$/;

/** Accepts 0771234567, 256771234567, +256 77 123 4567 → "+256771234567", or null. */
export function normalizeMtnPhone(raw: string): string | null {
  const digits = (raw ?? "").replace(/\D/g, "");
  const local = digits.startsWith("256") ? digits.slice(3) : digits.replace(/^0/, "");
  return MTN_LOCAL.test(local) ? `+256${local}` : null;
}

/** "+256771234567" → "+256 771 234 567" */
export function formatPhone(phone: string | null | undefined) {
  const digits = (phone ?? "").replace(/\D/g, "");
  const local = digits.startsWith("256") ? digits.slice(3) : digits;
  if (local.length !== 9) return phone ?? "—";
  return `+256 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Kampala",
  }).format(new Date(value));
}

/** 365 days → 12 months, 456 → 15, 730 → 24. */
export function termMonths(termDays: number) {
  return Math.max(1, Math.round(Number(termDays) / 30.4375));
}

/** "12 months (1 year)" */
export function formatTerm(termDays: number) {
  const months = termMonths(termDays);
  return months % 12 === 0
    ? `${months} months (${months / 12} ${months / 12 === 1 ? "year" : "years"})`
    : `${months} months`;
}
