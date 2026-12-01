import Link from "next/link";

import { StatCard, StatusPill, btnSecondary } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { getDashboardStats } from "@/lib/data";
import { DISTRICTS, formatDate, formatPhone, formatUGX } from "@/lib/format";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-ink/60">
            Everything the shop has collected, newest first.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/products/new" className={btnSecondary}>
            Add product
          </Link>
          <Link href="/admin/leads" className={btnSecondary}>
            See users
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="New users" value={stats.leadsNew} hint={`${stats.leadsToday} today`} href="/admin/leads" />
        <StatCard label="Total users" value={stats.leadsTotal} hint="Names and MTN numbers captured" href="/admin/leads" />
        <StatCard
          label="Unpaid orders"
          value={stats.ordersUnpaid}
          hint={`${stats.ordersPending} still pending`}
          href="/admin/orders?status=unpaid"
        />
        <StatCard
          label="Completed value"
          value={formatUGX(stats.revenueCompleted)}
          hint={`${stats.ordersCompleted} completed ${stats.ordersCompleted === 1 ? "order" : "orders"}`}
          href="/admin/orders"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Live products" value={stats.productsActive} hint="Visible in the shop" href="/admin/products" />
        <StatCard label="Out of stock" value={stats.outOfStock} hint="Stock set to zero" href="/admin/products" />
        <StatCard label="Districts" value={DISTRICTS.length - 1} hint="Where agents deliver" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-card border border-black/5 bg-white shadow-sm">
          <header className="flex items-center justify-between gap-3 border-b border-black/5 px-5 py-4">
            <h2 className="font-semibold">Latest users</h2>
            <Link href="/admin/leads" className="text-sm font-semibold text-brand-dark">
              All users →
            </Link>
          </header>
          <ul className="divide-y divide-black/5">
            {stats.recentLeads.length ? (
              stats.recentLeads.map((lead) => (
                <li key={lead.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{lead.full_name}</p>
                    <p className="text-xs text-ink/55">
                      {formatPhone(lead.phone)} · {formatDate(lead.created_at)}
                    </p>
                  </div>
                  <StatusPill status={lead.status} />
                </li>
              ))
            ) : (
              <li className="px-5 py-6 text-sm text-ink/55">No users yet.</li>
            )}
          </ul>
        </section>

        <section className="rounded-card border border-black/5 bg-white shadow-sm">
          <header className="flex items-center justify-between gap-3 border-b border-black/5 px-5 py-4">
            <h2 className="font-semibold">Latest orders</h2>
            <Link href="/admin/orders" className="text-sm font-semibold text-brand-dark">
              All orders →
            </Link>
          </header>
          <ul className="divide-y divide-black/5">
            {stats.recentOrders.length ? (
              stats.recentOrders.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      <span className="font-mono text-xs text-ink/55">{order.order_number}</span>{" "}
                      {order.product_name}
                    </p>
                    <p className="text-xs text-ink/55">
                      {order.customer_name} · {formatPhone(order.customer_phone)} ·{" "}
                      {formatUGX(order.total_ugx)}
                    </p>
                  </div>
                  <StatusPill status={order.status} />
                </li>
              ))
            ) : (
              <li className="px-5 py-6 text-sm text-ink/55">No orders yet.</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
