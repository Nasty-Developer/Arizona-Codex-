import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-full border border-line bg-surface-2">
        <Compass className="size-5 text-ink-muted" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-semibold text-ink">We couldn’t find this page</h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        The link may have changed or the listing may no longer be available.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link href="/" className="inline-flex h-11 items-center rounded-full bg-accent px-5 text-[13px] font-medium text-accent-ink">
          Back to home
        </Link>
        <Link href="/discover" className="inline-flex h-11 items-center rounded-full border border-line px-5 text-[13px] font-medium text-ink-soft">
          Explore listings
        </Link>
        <Link href="/help" className="inline-flex h-11 items-center rounded-full border border-line px-5 text-[13px] font-medium text-ink-soft">
          Get help
        </Link>
      </div>
    </div>
  );
}
