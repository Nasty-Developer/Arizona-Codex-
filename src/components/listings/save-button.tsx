"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { clientApi } from "@/lib/api/browser";
import { useToast } from "@/components/ui/toast";

/**
 * Saves a business against the signed-in account. Signed-out visitors are sent
 * to sign in rather than having the state silently kept in the browser.
 */
export function SaveButton({
  listingId,
  title,
  initialSaved = false,
  className,
}: {
  listingId: string;
  title: string;
  initialSaved?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const { announce } = useToast();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  async function toggle(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;
    setBusy(true);
    const action = saved ? "saved.remove" : "saved.add";
    const result = await clientApi<{ saved: boolean }>(action, { business_id: listingId });
    setBusy(false);
    if (!result.ok) {
      if (result.code === "unauthenticated") {
        announce("Sign in to save businesses");
        router.push("/login");
        return;
      }
      announce(result.message);
      return;
    }
    setSaved(result.data.saved);
    announce(result.data.saved ? `${title} saved` : `${title} removed from saved`);
    router.refresh();
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`}
      onClick={toggle}
      disabled={busy}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full border border-line bg-surface/90 text-ink-muted transition-colors hover:text-ink disabled:opacity-60",
        saved && "border-accent/40 text-accent",
        className,
      )}
    >
      {saved ? <BookmarkCheck className="size-4" aria-hidden="true" /> : <Bookmark className="size-4" aria-hidden="true" />}
    </button>
  );
}
