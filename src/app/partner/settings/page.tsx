import type { Metadata } from "next";
import Link from "next/link";
import { currentUser, serverApi } from "@/lib/api/server";
import { BusinessProfileForm, type EditableBusiness } from "@/components/partner/business-profile-form";

export const metadata: Metadata = { title: "Manage business profile" };

export default async function PartnerSettingsPage() {
  const user = await currentUser();
  if (!user) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="text-xl font-bold text-ink">Sign in to edit your business</h1>
        <Link href="/login?next=/partner/settings" className="mt-4 inline-flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">Sign in</Link>
      </div>
    );
  }
  const result = await serverApi<{ businesses: EditableBusiness[] }>("business.mine");
  return (
    <div className="container-page py-12">
      <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold text-ink">Business profiles</h1>
      <p className="mt-1.5 text-[13.5px] text-ink-muted">Edit contact and business details. Saved changes are persisted and checked against your account permissions.</p>
      {!result.ok ? (
        <p role="alert" className="mt-6 rounded-xl border border-danger/30 p-4 text-[13px] text-danger">{result.message}</p>
      ) : result.data.businesses.length === 0 ? (
        <div className="mt-6 rounded-xl border border-line p-6">
          <p className="text-[13px] text-ink-muted">No business linked to your account.</p>
          <Link href="/partner/register" className="mt-2 inline-block text-[13px] font-semibold text-accent underline">Register your business</Link>
        </div>
      ) : (
        <div className="mt-7 space-y-5">
          {result.data.businesses.map(business => <BusinessProfileForm key={business.id} business={business} />)}
        </div>
      )}
    </div>
  );
}
