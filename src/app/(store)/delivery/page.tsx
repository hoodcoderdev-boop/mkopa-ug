import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { SectionHeading, btnPrimary } from "@/components/ui";
import {
  CORE_DISTRICTS,
  DELIVERY_ZONES,
  UPCOUNTRY_DISTRICTS,
  deliveryEstimate,
} from "@/lib/delivery";
import { SITE, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Delivery and installation",
  description:
    "How M-KOPA delivers in Uganda: free delivery, same-day in Kampala, Wakiso and Mukono, 1–3 working days upcountry, installation included and an agent call before every drop-off.",
  alternates: { canonical: "/delivery" },
  openGraph: {
    url: absoluteUrl("/delivery"),
    title: "Delivery and installation · M-KOPA Uganda",
    description:
      "Free delivery across Uganda. Same day in Kampala, Wakiso and Mukono; one to three working days upcountry, with installation and testing on arrival.",
    images: ["/og.jpg"],
  },
};

const DELIVERY_DAY = [
  {
    title: "The agent calls you",
    body: "About 30 minutes before the drop-off you get a call from the agent bringing your product, so somebody is home to receive it.",
  },
  {
    title: "You show your national ID",
    body: "The name, the ID and the MTN number on the order must be the same person. That is how we keep the product and the payment plan in your name.",
  },
  {
    title: "We install and test it",
    body: "TVs are mounted or set up and tuned, fridges and freezers are switched on and checked, cookers are connected and tested, bodas are handed over with the toolkit and paperwork.",
  },
  {
    title: "You sign the delivery note",
    body: "You get a copy showing the product, the serial number, the deposit paid and the daily amount. Your daily payments start the next day.",
  },
];

const CHECKLIST = [
  "A charged phone — the agent will call before arriving.",
  "Your original national ID, in the same name as the MTN number.",
  "Someone at the delivery address to receive and sign.",
  "A clear path to the room where the product will stand.",
  "For TVs: the wall or stand position you want.",
  "For bodas: a helmet and a safe place to keep the bike.",
];

const FAQS = [
  {
    q: "How much does delivery cost?",
    a: "Nothing. Delivery is free in every district we serve, and installation and testing are included in the price. There is no separate transport fee on the bill.",
  },
  {
    q: "Can I get same-day delivery in Kampala?",
    a: `Yes, if you approve the payment before 3:00pm on a Monday to Saturday. Orders after 3:00pm, and orders in ${CORE_DISTRICTS.join(", ")} placed on a Sunday, arrive the next working day.`,
  },
  {
    q: "How long does upcountry delivery take?",
    a: `One to three working days to ${UPCOUNTRY_DISTRICTS.slice(0, 4).join(", ")} and the other towns we serve. The product travels by bus or courier and a district agent hands it over or arranges a pickup point with you.`,
  },
  {
    q: "What if nobody is at home when the agent arrives?",
    a: "The agent calls, waits and then reschedules to the next working day at no cost. Two failed attempts send the order back to the branch, and an agent calls you to agree a new day.",
  },
  {
    q: "Can I collect the product myself?",
    a: "Yes. Choose that when the agent calls and collect from the nearest M-KOPA branch with your national ID. Collection is available the same working day.",
  },
  {
    q: "What if the product arrives damaged?",
    a: "Refuse the delivery and the agent takes it back on the spot. Nothing is deducted, and a replacement is scheduled. Damage reported after signing is covered by the 12-month warranty.",
  },
];

export default function DeliveryPage() {
  const estimate = deliveryEstimate();
  const core = deliveryEstimate("Kampala");

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "M-KOPA Uganda delivery and installation",
    serviceType: "Home delivery and installation",
    provider: { "@type": "Organization", name: SITE.name, url: SITE.url },
    areaServed: [...CORE_DISTRICTS, ...UPCOUNTRY_DISTRICTS].map((name) => ({
      "@type": "AdministrativeArea",
      name,
    })),
    offers: {
      "@type": "Offer",
      price: 0,
      priceCurrency: SITE.currency,
      availability: "https://schema.org/InStock",
    },
    termsOfService: absoluteUrl("/delivery"),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd data={[serviceSchema, faqSchema]} />

      <nav aria-label="Breadcrumb" className="text-sm text-ink/50">
        <Link href="/" className="hover:text-brand-dark">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink/70">Delivery</span>
      </nav>

      <div className="mt-4 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
          Delivery &amp; installation
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Free delivery, installation included, and you know the day before you pay.
        </h1>
        <p className="mt-3 text-ink/65">
          Every product on this site is delivered by an M-KOPA agent, installed and tested before
          you sign for it. Kampala, Wakiso and Mukono are served by our own riders; the rest of
          Uganda goes by bus or courier. Delivery is free everywhere we sell.
        </p>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Cost", "Free"],
          ["Delivery days", "Mon – Sat"],
          ["City promise", core.earliestLabel === "Today" ? "Today" : core.earliestLabel],
          ["Upcountry", `${estimate.earliestLabel} – ${estimate.latestLabel}`.replace("Today – ", "")],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">{label}</dt>
            <dd className="mt-1 text-sm font-bold text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-14">
        <SectionHeading
          eyebrow="Where we deliver"
          title="Timelines by district"
          blurb="Working days are Monday to Saturday. The clock starts once your MTN Mobile Money payment is approved."
        />
        <div className="mt-6 overflow-hidden rounded-card border border-black/5 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist text-xs uppercase tracking-wide text-ink/50">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Zone
                </th>
                <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">
                  Districts
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Arrives
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {DELIVERY_ZONES.map((zone) => (
                <tr key={zone.name} className="align-top">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-ink">{zone.name}</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink/55">{zone.promise}</p>
                  </td>
                  <td className="hidden px-4 py-4 text-ink/60 sm:table-cell">
                    {zone.districts.join(", ")}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-semibold text-brand-dark">
                    {zone.days}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink/50">
          Outside these districts choose “Other” at checkout and an agent calls to agree the nearest
          pickup point.
        </p>
      </section>

      <section className="mt-14">
        <SectionHeading eyebrow="On the day" title="What happens when the agent arrives" />
        <ol className="mt-6 grid gap-3 sm:grid-cols-2">
          {DELIVERY_DAY.map((step, index) => (
            <li key={step.title} className="rounded-card border border-black/5 bg-white p-5 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-sm font-bold text-brand-deep">
                {index + 1}
              </span>
              <h3 className="mt-3 font-semibold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 grid gap-4 lg:grid-cols-2">
        <div className="rounded-card border border-black/5 bg-white p-6">
          <h2 className="text-lg font-bold tracking-tight">Have this ready</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-ink/70">
            {CHECKLIST.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="mt-0.5 text-brand" aria-hidden>
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-card bg-brand-deep p-6 text-white">
          <h2 className="text-lg font-bold tracking-tight">If something goes wrong</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/75">
            A missed drop-off is rescheduled to the next working day at no cost. A damaged or wrong
            item is refused on the spot and replaced — nothing is deducted from what you paid. After
            signing, the 12-month warranty covers faults, and our technicians repair appliances in
            your home.
          </p>
          <p className="mt-4 text-sm font-semibold text-sun">
            Delivery desk: {SITE.phoneDisplay} · Mon–Sat 8:00am–6:00pm
          </p>
        </div>
      </section>

      <section className="mt-14">
        <SectionHeading eyebrow="Questions" title="Delivery questions" />
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-card border border-black/5 bg-white px-5 py-4 shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink">
                {faq.q}
                <span className="text-ink/40 transition group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-ink/70">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-card bg-mist px-6 py-6">
        <p className="max-w-md text-sm text-ink/70">
          Ready when you are. Pick a product, choose the deposit or the full price, and the agent
          calls you to lock the delivery day.
        </p>
        <Link href="/products" className={btnPrimary}>
          Browse the catalogue
        </Link>
      </div>
    </div>
  );
}
