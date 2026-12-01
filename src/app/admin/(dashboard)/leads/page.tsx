import Link from "next/link";

import { SubmitButton } from "@/components/submit-button";
import { StatusPill, btnQuiet, inputClass } from "@/components/ui";
import { saveLeadNotesAction, setLeadStatusAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { LEAD_STATUSES } from "@/lib/catalog";
import { listLeads } from "@/lib/data";
import { formatDate, formatPhone } from "@/lib/format";

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const { status } = await searchParams;
  const activeStatus = (LEAD_STATUSES as readonly string[]).includes(status ?? "")
    ? status
    : undefined;
  const leads = await listLeads(activeStatus);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="mt-1 text-sm text-ink/60">
          Everyone who gave their name and MTN number on the welcome gate, newest first.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <FilterLink href="/admin/leads" label="All" active={!activeStatus} />
        {LEAD_STATUSES.map((item) => (
          <FilterLink
            key={item}
            href={`/admin/leads?status=${item}`}
            label={item}
            active={activeStatus === item}
          />
        ))}
      </div>

      <ul className="space-y-3">
        {leads.map((lead) => (
          <li key={lead.id} className="rounded-card border border-black/5 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{lead.full_name}</p>
                  <StatusPill status={lead.status} />
                </div>
                <p className="mt-1 text-sm text-ink/65">{formatPhone(lead.phone)}</p>
                <p className="mt-0.5 text-xs text-ink/45">
                  {lead.network} · {lead.visits} {lead.visits === 1 ? "visit" : "visits"} ·{" "}
                  {lead.source ?? "direct"} · joined {formatDate(lead.created_at)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${lead.phone}`}
                  className={`${btnQuiet} border-brand/30 text-brand-dark`}
                >
                  Call
                </a>
                <form action={setLeadStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={lead.id} />
                  <select
                    name="status"
                    defaultValue={lead.status}
                    aria-label={`Status for ${lead.full_name}`}
                    className="rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize text-ink/80"
                  >
                    {LEAD_STATUSES.map((item) => (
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

            <details className="mt-3 border-t border-dashed border-black/10 pt-3">
              <summary className="cursor-pointer text-xs font-semibold text-brand-dark">
                Notes {lead.notes ? "· added" : "· none yet"}
              </summary>
              <form action={saveLeadNotesAction} className="mt-2 space-y-2">
                <input type="hidden" name="id" value={lead.id} />
                <textarea
                  name="notes"
                  rows={2}
                  maxLength={1000}
                  defaultValue={lead.notes ?? ""}
                  placeholder="Called on Tuesday, wants delivery after 5pm."
                  className={inputClass}
                />
                <SubmitButton className={btnQuiet} pendingLabel="Saving…">
                  Save notes
                </SubmitButton>
              </form>
            </details>
          </li>
        ))}
      </ul>

      {leads.length === 0 ? (
        <p className="rounded-card border border-dashed border-black/15 bg-white p-8 text-center text-sm text-ink/60">
          No users {activeStatus ? `with the status “${activeStatus}”` : "yet"}. They appear here as
          soon as someone fills in the welcome form.
        </p>
      ) : null}
    </div>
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
