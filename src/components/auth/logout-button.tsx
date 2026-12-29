"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { clientApi } from "@/lib/api/browser";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await clientApi("auth.logout");
        router.push("/");
        router.refresh();
      }}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[12.5px] font-medium text-ink-soft transition-colors hover:text-ink disabled:opacity-60"
    >
      <LogOut className="size-3.5" aria-hidden="true" />
      {busy ? "Signing out" : "Sign out"}
    </button>
  );
}
