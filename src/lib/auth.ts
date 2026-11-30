import "server-only";

import { redirect } from "next/navigation";

import { supabaseServer } from "@/lib/supabase/server";
import type { AdminProfile } from "@/lib/types";

/** The signed-in admin, or null when nobody is signed in / not an admin. */
export async function getAdminUser() {
  const db = await supabaseServer();
  const {
    data: { user },
  } = await db.auth.getUser();

  if (!user) return null;

  const { data: profile } = await db
    .from("profiles")
    .select("id, email, full_name, is_admin")
    .eq("id", user.id)
    .maybeSingle<AdminProfile>();

  if (!profile?.is_admin) return null;

  return { id: user.id, email: user.email ?? null, profile };
}

/** Same as getAdminUser, but sends visitors to the login page instead. */
export async function requireAdmin() {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  return admin;
}
