"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { clientApi } from "@/lib/api/browser";

export function ReplyForm({ enquiryId }: { enquiryId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="mt-2 flex flex-wrap items-start gap-2"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setBusy(true);
        setError(null);
        const result = await clientApi("enquiry.respond", { enquiry_id: enquiryId, response: String(form.get("response") ?? "") });
        setBusy(false);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        router.refresh();
      }}
    >
      <input name="response" required minLength={2} placeholder="Write a reply" className="h-9 min-w-0 flex-1 rounded-full border border-line bg-surface px-3 text-[13px] text-ink" />
      <button type="submit" disabled={busy} className="inline-flex h-9 items-center rounded-full bg-accent px-3 text-[12.5px] font-semibold text-accent-ink disabled:opacity-60">
        {busy ? "Sending…" : "Reply"}
      </button>
      {error ? <p role="alert" className="w-full text-[12px] text-danger">{error}</p> : null}
    </form>
  );
}
