import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/logo";
import { getAdminUser } from "@/lib/auth";

export const metadata = {
  title: "Admin sign in",
  robots: { index: false },
};


export default async function AdminLoginPage() {
  if (await getAdminUser()) redirect("/admin");

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex justify-center">
          <Logo showCountry />
        </Link>

        <div className="mt-8 rounded-card border border-black/5 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-xl font-bold tracking-tight">Admin sign in</h1>
          <p className="mt-2 mb-6 text-sm text-ink/60">
            Staff only. Use the email and password of an account that has admin access.
          </p>
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs text-ink/50">
          <Link href="/" className="hover:text-brand-dark">
            Back to the shop
          </Link>
        </p>
      </div>
    </main>
  );
}
