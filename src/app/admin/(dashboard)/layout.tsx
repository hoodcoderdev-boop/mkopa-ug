import Link from "next/link";

import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/logo";
import { SubmitButton } from "@/components/submit-button";
import { btnQuiet } from "@/components/ui";
import { signOutAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";

export const metadata = {
  title: "Admin",
  robots: { index: false },
};

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b border-black/5 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/admin" className="flex items-center gap-3">
            <Logo showCountry />
          </Link>
          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-brand-deep">
            Admin
          </span>

          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-ink/60 sm:block">
              {admin.profile.full_name ?? admin.email}
            </span>
            <Link href="/" className="text-sm font-semibold text-ink/60 hover:text-brand-dark">
              View shop
            </Link>
            <form action={signOutAction}>
              <SubmitButton className={btnQuiet} pendingLabel="Signing out…">
                Sign out
              </SubmitButton>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <aside className="lg:w-52 lg:shrink-0">
          <AdminNav />
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
