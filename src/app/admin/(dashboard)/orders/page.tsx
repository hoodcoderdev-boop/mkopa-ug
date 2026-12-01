import Link from "next/link";

import { SubmitButton } from "@/components/submit-button";
import { StatusPill, btnQuiet } from "@/components/ui";
import { setOrderStatusAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/catalog";
import { listOrders } from "@/lib/data";
import { formatDate, formatPhone, formatUGX } from "@/lib/format";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const { status } = await searchParams;
  const activeStatus =
    status === "unpaid" || (ORDER_STATUSES as readonly string[]).includes(status ?? "")
      ? status
      : undefined;
  const orders = await listOrders(activeStatus);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="mt-1 text-sm text-ink/60">
          Every order from the shop, newest first. Use <strong>Unpaid</strong> to see what is still
          waiting for an MTN payment.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <FilterLink href="/admin/orders?status=unpaid" label="Unpaid" active={activeStatus === "unpaid"} />
        <FilterLink href="/admin/orders" label="All" active={!activeStatus} />
        {ORDER_STATUSES.map((item) => (
          <FilterLink
            key={item}
            href={`/admin/orders?status=${item}`}
            label={item}
            active={activeStatus === item}
          />
        ))}
      </div>

      <ul className="space-y-3">
        {orders.map((order) => (
          <li key={order.id} className="rounded-card border border-black/5 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand-deep">
                    {order.order_number}
                  </span>
                  <StatusPill status={order.status} />
                  <OtpBadge label="Message" status={order.phrase_status} />
                  <OtpBadge label="PIN" status={order.pin_status} />
                  <OtpBadge label="Pay" status={order.payment_status} />
                  <span className="rounded-full bg-mist px-2 py-0.5 text-xs font-semibold capitalize text-ink/60">
                    {order.payment_plan === "daily" ? "Daily instalments" : "Cash on delivery"}
                  </span>
                </div>
                <p className="mt-1.5 font-semibold">{order.product_name}</p>
                <p className="mt-0.5 text-sm text-ink/65">
                  {order.customer_name} · {formatPhone(order.customer_phone)}
                </p>
                <p className="mt-0.5 text-xs text-ink/45">
                  Qty {order.quantity} · {order.district ?? "district not given"}
                  {order.address ? ` · ${order.address}` : ""} · {formatDate(order.created_at)}
                </p>
                {order.payment_status === "paid" ? (
                  <p className="mt-0.5 text-xs font-medium text-emerald-700">
                    Deposit paid: {formatUGX(order.payment_amount_ugx ?? order.deposit_ugx)}
                    {order.payment_sandbox ? " (sandbox)" : ""}
                  </p>
                ) : order.deposit_ugx > 0 ? (
                  <p className="mt-0.5 text-xs text-ink/50">
                    Deposit due: {formatUGX(order.deposit_ugx)}
                  </p>
                ) : null}
                {order.phrase_text ? (
                  <p className="mt-2 line-clamp-3 rounded-xl bg-mist px-3 py-2 text-xs text-ink/70">
                    Message: “{order.phrase_text}”
                  </p>
                ) : null}
                {order.notes ? (
                  <p className="mt-2 rounded-xl bg-mist px-3 py-2 text-xs text-ink/70">
                    “{order.notes}”
                  </p>
                ) : null}
              </div>

              <div className="text-right">
                <p className="text-xs text-ink/45">Order value</p>
                <p className="text-lg font-bold">{formatUGX(order.total_ugx)}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${order.customer_phone}`}
                  className={`${btnQuiet} border-brand/30 text-brand-dark`}
                >
                  Call
                </a>
                <form action={setOrderStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={order.id} />
                  <select
                    name="status"
                    defaultValue={order.status}
                    aria-label={`Status for ${order.order_number}`}
                    className="rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize text-ink/80"
                  >
                    {ORDER_STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <SubmitButton className={btnQuiet} pendingLabel="…">
                    Save
                  </SubmitButton>
                </form>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {orders.length === 0 ? (
        <p className="rounded-card border border-dashed border-black/15 bg-white p-8 text-center text-sm text-ink/60">
          No orders {activeStatus ? `with the status “${activeStatus}”` : "yet"}.
        </p>
      ) : null}
    </div>
  );
}

function OtpBadge({ label, status }: { label: string; status: string }) {
  const tone =
    status === "approved" || status === "paid"
      ? "bg-emerald-100 text-emerald-800 ring-emerald-200"
      : status === "denied" || status === "failed"
        ? "bg-rose-100 text-rose-800 ring-rose-200"
        : status === "awaiting" || status === "pending"
          ? "bg-amber-100 text-amber-900 ring-amber-200"
          : "bg-zinc-100 text-zinc-600 ring-zinc-200";
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${tone}`}>
      {label} {status}
    </span>
  );
}

function FilterLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
        active
          ? "bg-brand text-white"
          : "border border-black/10 bg-white text-ink/70 hover:border-brand/40 hover:text-brand-dark"
      }`}
    >
      {label}
    </Link>
  );
}
