import type { Metadata } from "next";
import Link from "next/link";
import { currentUser } from "@/lib/api/server";
import { VerifyPanel } from "@/components/auth/verify-panel";

export const metadata: Metadata = { title: "Verify your email" };

export default async function VerifyPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const raw = params.token;
  const token = typeof raw === "string" ? raw : Array.isArray(raw) ? raw[0] ?? "" : "";
  const user = await currentUser();

  return (
    <div className="container-page py-14">
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink">Verify your email</h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
          {user?.email_verified
            ? "Your email is already verified. You can book and message businesses."
            : "Bookings and enquiries need a verified email address. Paste the token from your verification message, or use the link you were sent."}
        </p>
        <VerifyPanel initialToken={token} alreadyVerified={Boolean(user?.email_verified)} />
        <p className="mt-4 text-center text-[12.5px] text-ink-muted">
          <Link href="/account" className="font-medium text-accent underline-offset-2 hover:underline">
            Go to my account
          </Link>
        </p>
      </div>
    </div>
  );
}
