/**
 * Delivery rules shown on the product page and the /delivery page, and used to
 * turn an order's district into a promise the agent can keep.
 *
 * We deliver Monday to Saturday. Kampala, Wakiso and Mukono are served by our
 * own riders (same day before 3pm, otherwise the next working day). Every other
 * district goes by bus or courier and takes one to three working days.
 */

export const CORE_DISTRICTS = ["Kampala", "Wakiso", "Mukono"];

export const UPCOUNTRY_DISTRICTS = [
  "Jinja",
  "Mbarara",
  "Gulu",
  "Mbale",
  "Masaka",
  "Fort Portal",
  "Arua",
  "Lira",
  "Soroti",
];

export const CUTOFF_HOUR = 15;

export const DELIVERY_ZONES = [
  {
    name: "Kampala, Wakiso & Mukono",
    districts: CORE_DISTRICTS,
    promise: "Same day if you order before 3:00pm, otherwise the next working day.",
    days: "0–1 working day",
  },
  {
    name: "Upcountry towns",
    districts: UPCOUNTRY_DISTRICTS,
    promise: "Sent by bus or courier the same day, then collected or delivered by a district agent.",
    days: "1–3 working days",
  },
  {
    name: "Everywhere else in Uganda",
    districts: ["Other districts"],
    promise: "An agent calls to agree the nearest pickup point and the exact day.",
    days: "2–4 working days",
  },
];

/** Monday–Saturday are working days; Sunday is not. */
function addWorkingDays(from: Date, days: number) {
  const date = new Date(from);
  let added = 0;
  while (added < days) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0) added += 1;
  }
  return date;
}

function nextWorkingDay(from: Date) {
  const date = addWorkingDays(from, 1);
  return date;
}

export function formatDeliveryDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export type DeliveryEstimate = {
  zone: "core" | "upcountry" | "remote";
  earliest: Date;
  latest: Date;
  earliestLabel: string;
  latestLabel: string;
  summary: string;
};

/**
 * `district` is the checkout selection. Without one we quote the two public
 * zones so the product page never promises a single date it cannot keep.
 */
export function deliveryEstimate(district?: string | null, now = new Date()): DeliveryEstimate {
  const chosen = district ?? "";
  const isCore = !chosen || CORE_DISTRICTS.includes(chosen);
  const isRemote = Boolean(chosen) && !CORE_DISTRICTS.includes(chosen) && !UPCOUNTRY_DISTRICTS.includes(chosen);

  const todayIsWorking = now.getDay() !== 0;
  const beforeCutoff = now.getHours() < CUTOFF_HOUR;
  const sameDay = isCore && todayIsWorking && beforeCutoff;

  const earliest = sameDay ? new Date(now) : nextWorkingDay(now);
  const latest = addWorkingDays(now, isCore ? 1 : isRemote ? 4 : 3);

  const zone: DeliveryEstimate["zone"] = isCore ? "core" : isRemote ? "remote" : "upcountry";

  const summary = isCore
    ? sameDay
      ? `Order before 3:00pm and it arrives today.`
      : `Arrives on ${formatDeliveryDate(latest)}.`
    : isRemote
      ? `An agent confirms the pickup point, usually by ${formatDeliveryDate(latest)}.`
      : `Arrives between ${formatDeliveryDate(earliest)} and ${formatDeliveryDate(latest)}.`;

  return {
    zone,
    earliest,
    latest,
    earliestLabel: sameDay ? "Today" : formatDeliveryDate(earliest),
    latestLabel: formatDeliveryDate(latest),
    summary,
  };
}
