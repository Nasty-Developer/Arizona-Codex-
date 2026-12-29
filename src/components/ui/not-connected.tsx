import Link from "next/link";
import { PlugZap } from "lucide-react";

export function NotConnected({ title, body }: { title: string; body: string }) {
  return (
    <div className="container-page py-14">
      <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-line-strong bg-surface/60 p-7 text-center">
        <span className="mx-auto flex size-11 items-center justify-center rounded-full border border-line bg-surface-2 text-ink-muted">
          <PlugZap className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-lg font-bold text-ink">{title}</h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">{body}</p>
        <Link href="/account" className="mt-5 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
          Go to your account
        </Link>
      </div>
    </div>
  );
}
