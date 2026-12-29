"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertOctagon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Phase 1 has no error reporting service; the console is the only sink.
    console.error("Arizona route error:", error.message);
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-full border border-line bg-surface-2">
        <AlertOctagon className="size-5 text-danger" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-semibold text-ink">Something broke on this screen</h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        The demo data is untouched. Try again, or return to a stable route. If this keeps happening, note the route and
        the time so it can be reproduced.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button onClick={reset}>Try again</Button>
        <Link href="/" className="inline-flex h-11 items-center rounded-full border border-line px-5 text-[13px] font-medium text-ink-soft">
          Go home
        </Link>
      </div>
    </div>
  );
}
