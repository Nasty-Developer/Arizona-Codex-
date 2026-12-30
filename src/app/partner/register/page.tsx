import type { Metadata } from "next";
import Link from "next/link";
import { currentUser } from "@/lib/api/server";
import { categories } from "@/lib/data/catalog";
import { BusinessForm } from "@/components/partner/business-form";

export const metadata: Metadata = { title: "Register a business" };

export default async function PartnerRegisterPage() {
  const [user, list] = await Promise.all([currentUser(), categories()]);

  if (!user) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-6 text-center shadow-e1">
          <h1 className="text-xl font-bold text-ink">Create an owner account first</h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
            Business registration is tied to an account so you can manage listings, bookings and enquiries.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Link href="/register?next=/partner/register" className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
              Create account
            </Link>
            <Link href="/login?next=/partner/register" className="inline-flex h-10 items-center rounded-full border border-line px-4 text-[13px] font-medium text-ink-soft">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-3xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">For partners</p>
        <h1 className="mt-2 text-[clamp(1.6rem,3.4vw,2.2rem)] font-extrabold leading-tight text-ink">Register a business</h1>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-ink-muted">
          Four short steps: identity, location and contact, showcase, then a preview you confirm. Everything is stored
          against your account and the listing stays hidden until an administrator approves it. Listings are free during
          the introductory campaign, and we do not promise customers, sales or earnings.
        </p>
        <p className="mt-2 text-[12.5px] text-ink-muted">
          New here? <Link href="/business" className="font-semibold text-accent hover:underline">See what the free listing includes</Link>.
        </p>
        <div className="mt-6">
          <BusinessForm categories={list} defaultCity={user.city || "mumbai"} />
        </div>
      </div>
    </div>
  );
}
