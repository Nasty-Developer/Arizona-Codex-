"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { clientApi } from "@/lib/api/browser";

export function DecisionButtons({ businessId, status }: { businessId: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function decide(decision: "approved" | "rejected" | "suspended") {
    setBusy(decision);
    setError(null);
    const result = await clientApi("admin.business.decide", { business_id: businessId, decision });
    setBusy(null);
    if (!result.ok) return setError(result.message);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap gap-1.5">
        {status !== "approved" ? (
          <button
            type="button"
            onClick={() => decide("approved")}
            disabled={busy !== null}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-accent px-3 text-[12px] font-semibold text-accent-ink disabled:opacity-60"
          >
            {busy === "approved" ? <Loader2 className="size-3 animate-spin" aria-hidden="true" /> : null}
            Approve
          </button>
        ) : null}
        {status !== "rejected" ? (
          <button
            type="button"
            onClick={() => decide("rejected")}
            disabled={busy !== null}
            className="inline-flex h-8 items-center rounded-full border border-line px-3 text-[12px] font-medium text-ink-soft hover:text-ink disabled:opacity-60"
          >
            Reject
          </button>
        ) : null}
        {status === "approved" ? (
          <button
            type="button"
            onClick={() => decide("suspended")}
            disabled={busy !== null}
            className="inline-flex h-8 items-center rounded-full border border-danger/40 px-3 text-[12px] font-medium text-danger disabled:opacity-60"
          >
            Suspend
          </button>
        ) : null}
      </div>
      {error ? <p className="text-[11px] text-danger">{error}</p> : null}
    </div>
  );
}
