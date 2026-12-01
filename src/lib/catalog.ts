import type { Category } from "@/lib/types";

export type CategoryMeta = {
  value: Category;
  label: string;
  nav: string;
  blurb: string;
  gradient: string;
};

export const CATEGORIES: CategoryMeta[] = [
  {
    value: "tv",
    label: "Televisions",
    nav: "TVs",
    blurb: "M-KOPA, Hisense, Samsung, TCL and Pixel — 32\" to 85\", from UGX 1,450 a day.",
    gradient: "from-indigo-500 via-violet-600 to-brand-deep",
  },
  {
    value: "phones",
    label: "Smartphones",
    nav: "Phones",
    blurb: "Samsung, Tecno, Infinix, Xiaomi and Itel — Lipa Pole Pole over 24 months.",
    gradient: "from-brand via-emerald-500 to-teal-700",
  },
  {
    value: "motorbike",
    label: "Motorbikes",
    nav: "Motorbike",
    blurb: "TVS, Bajaj, Honda and electric bodas for work, deliveries and the daily run.",
    gradient: "from-orange-500 via-red-500 to-rose-700",
  },
  {
    value: "appliances",
    label: "Home appliances",
    nav: "Appliances",
    blurb: "Gas cookers, washing machines, fridges, freezers and microwaves.",
    gradient: "from-sky-500 via-cyan-600 to-blue-800",
  },
  {
    value: "furniture",
    label: "Furniture",
    nav: "Furniture",
    blurb: "Sofas, beds, dining sets, wardrobes and office furniture.",
    gradient: "from-amber-500 via-yellow-600 to-amber-800",
  },
];

export function categoryMeta(value: string): CategoryMeta {
  return CATEGORIES.find((c) => c.value === value) ?? CATEGORIES[0];
}

/** Filter groups offered inside a category. Order is the order shown in the shop. */
export const SUBCATEGORIES: Partial<Record<Category, string[]>> = {
  tv: ["M-KOPA", "Hisense", "Samsung", "TCL", "Pixel"],
  phones: ["Samsung", "Tecno", "Infinix", "Xiaomi", "Itel"],
  motorbike: ["Petrol", "Electric"],
  appliances: [
    "Electric Gas Cooker",
    "Washing Machine",
    "Fridges",
    "Freezer",
    "Microwave",
    "Blenders",
    "Fans",
    "Small Appliances",
    "Water Dispenser",
  ],
  furniture: ["Sofas", "Beds", "Dining", "Wardrobes", "Office & Study"],
};

export const LEAD_STATUSES = ["new", "contacted", "qualified", "converted", "lost"] as const;

export const ORDER_STATUSES = [
  "pending",
  "approved",
  "dispatched",
  "completed",
  "cancelled",
] as const;

/** Colour classes for a status pill. Literal strings so Tailwind keeps them. */
export const STATUS_TONE: Record<string, string> = {
  new: "bg-sky-100 text-sky-800 ring-sky-200",
  contacted: "bg-amber-100 text-amber-900 ring-amber-200",
  qualified: "bg-violet-100 text-violet-800 ring-violet-200",
  converted: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  lost: "bg-zinc-200 text-zinc-700 ring-zinc-300",
  pending: "bg-amber-100 text-amber-900 ring-amber-200",
  approved: "bg-sky-100 text-sky-800 ring-sky-200",
  dispatched: "bg-violet-100 text-violet-800 ring-violet-200",
  completed: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  cancelled: "bg-rose-100 text-rose-800 ring-rose-200",
};