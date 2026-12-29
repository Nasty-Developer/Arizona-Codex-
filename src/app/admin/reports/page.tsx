import { BarChart3 } from "lucide-react";
import { serverApi } from "@/lib/api/server";
import { EmptyState } from "@/components/ui/empty-state";

type Dispute = { id: string; reference: string; reason: string; details: string; status: string; created_date: string };

export default async function AdminReports() {
  const [disputes, audit] = await Promise.all([
    serverApi<{ disputes: Dispute[] }>("admin.disputes"),
    serverApi<{ entries: Array<{ id: string; action: string; entity_type: string; created_date: string; actor_role: string }> }>("admin.audit"),
  ]);
  const rows = disputes.ok ? disputes.data.disputes : [];
  const entries = audit.ok ? audit.data.entries.slice(0, 15) : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink">Reports and disputes</h1>
        <p className="mt-1 text-[13.5px] text-ink-muted">Customer disputes, plus the most recent audit trail.</p>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={BarChart3} title="No disputes open" body="Customers can raise a dispute from their account. Nothing is waiting right now." />
      ) : (
        <ul className="space-y-2">
          {rows.map((dispute) => (
            <li key={dispute.id} className="rounded-2xl border border-line bg-surface p-4 shadow-e1">
              <p className="text-[13.5px] font-semibold text-ink">
                {dispute.reason} <span className="font-mono text-[11px] text-ink-muted">{dispute.reference}</span>
              </p>
              <p className="mt-1 text-[12.5px] text-ink-muted">{dispute.details}</p>
              <p className="mt-1 text-[11px] uppercase tracking-wide text-ink-muted">{dispute.status}</p>
            </li>
          ))}
        </ul>
      )}

      <div>
        <h2 className="text-[15px] font-bold text-ink">Audit trail</h2>
        <ul className="mt-2 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {entries.length === 0 ? (
            <li className="p-4 text-[13px] text-ink-muted">No admin actions recorded yet.</li>
          ) : (
            entries.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 p-3 text-[12.5px]">
                <span className="font-medium text-ink">{entry.action}</span>
                <span className="text-ink-muted">
                  {entry.entity_type} · {entry.actor_role} · {new Date(entry.created_date).toLocaleDateString("en-IN")}
                </span>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
