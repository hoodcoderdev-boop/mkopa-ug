import "server-only";

import { connection } from "next/server";

import { supabasePublic } from "@/lib/supabase/public";
import { supabaseServer } from "@/lib/supabase/server";
import type { Category, Lead, Order, Product } from "@/lib/types";

function fail(context: string, error: { message: string } | null) {
  if (error) throw new Error(`${context}: ${error.message}`);
}

/* ------------------------------------------------------------------ catalogue */

export async function listProducts(
  options: { category?: string; subcategory?: string; search?: string } = {},
) {
  // Shop pages always read fresh prices instead of prerendering at build time.
  await connection();

  const db = supabasePublic();
  let query = db
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (options.category) query = query.eq("category", options.category);
  if (options.subcategory) query = query.eq("subcategory", options.subcategory);
  if (options.search) {
    // PostgREST splits `or` filters on commas and parentheses, so drop them.
    const safe = options.search.replace(/[,()]/g, " ").trim();
    if (safe) query = query.or(`name.ilike.%${safe}%,tagline.ilike.%${safe}%`);
  }

  const { data, error } = await query.returns<Product[]>();
  fail("Could not load the catalogue", error);
  return data ?? [];
}

export async function getProductBySlug(slug: string) {
  await connection();

  const db = supabasePublic();
  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle<Product>();
  fail("Could not load that product", error);
  return data;
}

export async function listRelatedProducts(product: Product, limit = 3) {
  await connection();

  const db = supabasePublic();
  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("is_active", true)
    .eq("category", product.category)
    .neq("id", product.id)
    .order("sort_order", { ascending: true })
    .limit(limit)
    .returns<Product[]>();
  fail("Could not load related products", error);
  return data ?? [];
}

export async function countProductsByCategory() {
  const products = await listProducts();
  const counts = new Map<Category, number>();
  for (const product of products) {
    counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  }
  return counts;
}

/* ----------------------------------------------------------------- admin reads */

export async function listAdminProducts() {
  const db = await supabaseServer();
  const { data, error } = await db
    .from("products")
    .select("*")
    .order("sort_order", { ascending: true })
    .returns<Product[]>();
  fail("Could not load products", error);
  return data ?? [];
}

export async function getProductById(id: string) {
  const db = await supabaseServer();
  const { data, error } = await db.from("products").select("*").eq("id", id).maybeSingle<Product>();
  fail("Could not load that product", error);
  return data;
}

export async function listLeads(status?: string) {
  const db = await supabaseServer();
  let query = db.from("leads").select("*").order("created_at", { ascending: false }).limit(200);
  if (status) query = query.eq("status", status);
  const { data, error } = await query.returns<Lead[]>();
  fail("Could not load leads", error);
  return data ?? [];
}

export async function listOrders(status?: string) {
  const db = await supabaseServer();
  let query = db.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  // "unpaid" is a payment filter, not an order status: anything not yet confirmed paid.
  if (status === "unpaid") query = query.neq("payment_status", "paid");
  else if (status) query = query.eq("status", status);
  const { data, error } = await query.returns<Order[]>();
  fail("Could not load orders", error);
  return data ?? [];
}

export type DashboardStats = {
  leadsTotal: number;
  leadsNew: number;
  leadsToday: number;
  ordersTotal: number;
  ordersPending: number;
  ordersUnpaid: number;
  ordersCompleted: number;
  revenueCompleted: number;
  productsActive: number;
  outOfStock: number;
  recentLeads: Lead[];
  recentOrders: Order[];
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const db = await supabaseServer();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [leadsTotal, leadsNew, leadsToday, ordersTotal, ordersPending, ordersUnpaid, ordersCompleted, productsActive, outOfStock, completed, recentLeads, recentOrders] =
    await Promise.all([
      db.from("leads").select("*", { count: "exact", head: true }),
      db.from("leads").select("*", { count: "exact", head: true }).eq("status", "new"),
      db
        .from("leads")
        .select("*", { count: "exact", head: true })
        .gte("created_at", startOfDay.toISOString()),
      db.from("orders").select("*", { count: "exact", head: true }),
      db.from("orders").select("*", { count: "exact", head: true }).eq("status", "pending"),
      db.from("orders").select("*", { count: "exact", head: true }).neq("payment_status", "paid"),
      db.from("orders").select("*", { count: "exact", head: true }).eq("status", "completed"),
      db.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
      db.from("products").select("*", { count: "exact", head: true }).eq("stock_quantity", 0),
      db.from("orders").select("total_ugx").eq("status", "completed").returns<{ total_ugx: number }[]>(),
      db.from("leads").select("*").order("created_at", { ascending: false }).limit(6).returns<Lead[]>(),
      db.from("orders").select("*").order("created_at", { ascending: false }).limit(6).returns<Order[]>(),
    ]);

  for (const result of [leadsTotal, leadsNew, leadsToday, ordersTotal, ordersPending, ordersUnpaid, ordersCompleted, productsActive, outOfStock, completed, recentLeads, recentOrders]) {
    fail("Could not load dashboard data", result.error);
  }

  return {
    leadsTotal: leadsTotal.count ?? 0,
    leadsNew: leadsNew.count ?? 0,
    leadsToday: leadsToday.count ?? 0,
    ordersTotal: ordersTotal.count ?? 0,
    ordersPending: ordersPending.count ?? 0,
    ordersUnpaid: ordersUnpaid.count ?? 0,
    ordersCompleted: ordersCompleted.count ?? 0,
    revenueCompleted: (completed.data ?? []).reduce((sum, row) => sum + Number(row.total_ugx), 0),
    productsActive: productsActive.count ?? 0,
    outOfStock: outOfStock.count ?? 0,
    recentLeads: recentLeads.data ?? [],
    recentOrders: recentOrders.data ?? [],
  };
}
