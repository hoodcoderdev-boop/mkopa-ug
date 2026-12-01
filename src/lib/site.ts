/** Single source of truth for everything search engines and share cards need. */
export const SITE = {
  name: "M-KOPA Uganda",
  legalName: "M-KOPA Uganda",
  url: "https://mkopa-uganda.online",
  description:
    "Buy TVs, smartphones, bodas, appliances and furniture in Uganda with a small deposit, then pay daily over MTN Mobile Money until the product is yours.",
  phone: "+256770000000",
  phoneDisplay: "0770 000 000",
  email: "support@mkopa-uganda.online",
  city: "Kampala",
  country: "UG",
  region: "Central Region",
  currency: "UGX",
  locale: "en_UG",
  openingHours: "Mo-Sa 08:00-18:00",
  socials: [] as string[],
} as const;

export function absoluteUrl(path = "/") {
  return new URL(path, SITE.url).toString();
}
