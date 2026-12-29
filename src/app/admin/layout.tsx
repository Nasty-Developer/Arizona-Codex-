import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { currentUser } from "@/lib/api/server";

export const metadata: Metadata = {
  title: "Administration",
  description: "Arizona platform administration.",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const isAdmin = user?.role === "admin";

  if (!isAdmin) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-line bg-surface p-6 text-center shadow-e1">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent">
            <ShieldAlert className="size-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-lg font-bold text-ink">Administrator access only</h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
            {user
              ? `You are signed in as a ${user.role.replace("_", " ")}. This area is restricted to administrators, and the check runs on the server for every request.`
              : "Sign in with an administrator account to open the control centre."}
          </p>
          <a href="/login" className="mt-5 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
            Sign in
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-[12px] text-ink-soft">
        <ShieldAlert className="size-4 shrink-0 text-accent" aria-hidden="true" />
        <p>
          Signed in as <span className="font-semibold text-ink">{user.email}</span>. Every action here is role-checked on
          the server and written to the audit log.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr] [&>*]:min-w-0">
        <AdminNav />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
