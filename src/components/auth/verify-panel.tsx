"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { clientApi } from "@/lib/api/browser";
import { Button } from "@/components/ui/button";

export function VerifyPanel({ initialToken, alreadyVerified }: { initialToken: string; alreadyVerified: boolean }) {
  const router = useRouter();
  const [token, setToken] = useState(initialToken);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(alreadyVerified);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const result = await clientApi("auth.verifyEmail", { token });
    setBusy(false);
    if (!result.ok) return setError(result.message);
    setDone(true);
    router.refresh();
  }

  if (done) {
    return (
      <p className="mt-6 rounded-2xl border border-line bg-surface p-5 text-[13px] text-ink-soft shadow-e1">
        Email verified. You can close this page.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3 rounded-2xl border border-line bg-surface p-5 shadow-e1">
      <label className="block">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Verification token</span>
        <input
          value={token}
          onChange={(event) => setToken(event.target.value)}
          required
          className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 font-mono text-[12px] text-ink"
        />
      </label>
      {error ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-[12.5px] text-danger">{error}</p> : null}
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {busy ? "Verifying" : "Verify email"}
      </Button>
    </form>
  );
}
