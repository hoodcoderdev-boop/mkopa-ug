import { CategoryGlyph } from "@/components/category-glyph";
import { Logo } from "@/components/logo";
import { LeadForm } from "@/components/lead-form";
import { CATEGORIES } from "@/lib/catalog";

export const metadata = {
  title: "Welcome",
  robots: { index: false },
};

const POINTS = [
  {
    title: "Pay small small",
    body: "A small deposit today, then a little every day with MTN Mobile Money.",
  },
  {
    title: "No bank account needed",
    body: "No collateral and no paperwork. Your M-KOPA agent handles everything.",
  },
  {
    title: "Yours to keep",
    body: "Finish your daily payments and the product is yours — with a 12-month warranty.",
  },
];

export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const target = next?.startsWith("/") && !next.startsWith("//") ? next : "/";

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative flex flex-col justify-between overflow-hidden bg-brand-deep px-6 py-10 text-white sm:px-10 lg:py-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(60% 45% at 80% 0%, rgba(255,197,61,0.55), transparent 60%), radial-gradient(50% 40% at 10% 100%, rgba(0,166,81,0.6), transparent 60%)",
          }}
        />
        <div className="relative">
          <Logo variant="light" showCountry />
        </div>

        <div className="relative mt-12 max-w-lg">
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            TVs, phones, bodas and furniture for every Ugandan home.
          </h1>
          <p className="mt-4 text-white/75">
            Tell us who you are and we will show you prices in Ugandan Shillings, the daily payment
            and what you pay on delivery.
          </p>

          <ul className="mt-10 space-y-5">
            {POINTS.map((point) => (
              <li key={point.title} className="flex gap-4">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-sun">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 13 4 4L19 7" />
                  </svg>
                </span>
                <span>
                  <span className="block font-semibold">{point.title}</span>
                  <span className="block text-sm text-white/70">{point.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-12 hidden gap-3 lg:flex">
          {CATEGORIES.map((category) => (
            <span
              key={category.value}
              className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-white/80"
            >
              <CategoryGlyph category={category.value} className="h-7 w-7" />
            </span>
          ))}
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="rounded-card border border-black/5 bg-white p-6 shadow-xl shadow-brand/5 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
              Step 1 of 2
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight">What is your name?</h2>
            <p className="mt-2 mb-6 text-sm text-ink/60">
              We keep your name and MTN number so an agent can call you about your order and
              instalments.
            </p>

            <LeadForm source="/welcome" next={target} />
            <noscript>
              <p className="mt-4 text-xs text-ink/60">
                This form needs JavaScript. Please call 0770 000 000 and we will help you.
              </p>
            </noscript>
          </div>
        </div>
      </section>
    </main>
  );
}
