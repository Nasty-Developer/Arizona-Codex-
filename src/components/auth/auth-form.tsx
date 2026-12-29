"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { clientApi } from "@/lib/api/browser";
import { Button } from "@/components/ui/button";

type Mode = "login" | "register" | "forgot" | "reset";

const COPY: Record<Mode, { title: string; intro: string; cta: string }> = {
  login: { title: "Welcome back", intro: "Sign in to manage bookings, enquiries and saved businesses.", cta: "Sign in" },
  register: { title: "Create your account", intro: "One account covers booking, messaging and listing a business.", cta: "Create account" },
  forgot: { title: "Reset your password", intro: "We will issue a reset token for your account.", cta: "Send reset link" },
  reset: { title: "Choose a new password", intro: "Paste the reset token you received and pick a new password.", cta: "Update password" },
};

export function AuthForm({ mode, token: initialToken = "", next = "/account" }: { mode: Mode; token?: string; next?: string }) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("mumbai");
  const [role, setRole] = useState<"customer" | "business_owner">("customer");
  const [token, setToken] = useState(initialToken);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const copy = COPY[mode];

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);

    if (mode === "login") {
      const result = await clientApi<{ user: { role: string } }>("auth.login", { email, password });
      setBusy(false);
      if (!result.ok) return setError(result.message);
      router.push(result.data.user.role === "admin" ? "/admin" : next);
      router.refresh();
      return;
    }

    if (mode === "register") {
      const result = await clientApi<{ verification_token?: string }>("auth.register", {
        email,
        password,
        full_name: fullName,
        city,
        role,
      });
      if (!result.ok) {
        setBusy(false);
        return setError(result.message);
      }
      // Email delivery is not connected yet, so the account is verified with the
      // token the API just issued. Swap this for the emailed link once a mail
      // provider is configured.
      if (result.data.verification_token) {
        await clientApi("auth.verifyEmail", { token: result.data.verification_token });
      }
      setBusy(false);
      router.push(next);
      router.refresh();
      return;
    }

    if (mode === "forgot") {
      const result = await clientApi<{ reset_token?: string }>("auth.requestReset", { email });
      setBusy(false);
      if (!result.ok) return setError(result.message);
      if (result.data.reset_token) {
        setNotice("Reset token issued. Continue to set a new password.");
        router.push(`/reset?token=${encodeURIComponent(result.data.reset_token)}`);
      } else {
        setNotice("If that email is registered, a reset token has been issued.");
      }
      return;
    }

    const result = await clientApi("auth.resetPassword", { token, password });
    setBusy(false);
    if (!result.ok) return setError(result.message);
    setNotice("Password updated. You can sign in now.");
    router.push("/login");
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink">{copy.title}</h1>
      <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">{copy.intro}</p>

      <form onSubmit={submit} className="mt-6 space-y-3 rounded-2xl border border-line bg-surface p-5 shadow-e1">
        {mode === "register" ? (
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Full name</span>
            <input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
              minLength={2}
              autoComplete="name"
              className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-[13px] text-ink"
            />
          </label>
        ) : null}

        {mode === "login" || mode === "register" || mode === "forgot" ? (
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-[13px] text-ink"
            />
          </label>
        ) : null}

        {mode === "reset" ? (
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Reset token</span>
            <input
              value={token}
              onChange={(event) => setToken(event.target.value)}
              required
              className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 font-mono text-[12px] text-ink"
            />
          </label>
        ) : null}

        {mode === "login" || mode === "register" || mode === "reset" ? (
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
              {mode === "reset" ? "New password" : "Password"}
            </span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={10}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-[13px] text-ink"
            />
            {mode !== "login" ? <span className="mt-1 block text-[11px] text-ink-muted">At least 10 characters with one letter and one number.</span> : null}
          </label>
        ) : null}

        {mode === "register" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">City</span>
              <select
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-[13px] text-ink"
              >
                {["mumbai", "pune", "bengaluru", "delhi", "hyderabad", "ahmedabad", "jaipur", "kolkata", "chennai", "surat"].map((id) => (
                  <option key={id} value={id}>
                    {id.charAt(0).toUpperCase() + id.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">I am a</span>
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as "customer" | "business_owner")}
                className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-[13px] text-ink"
              >
                <option value="customer">Customer</option>
                <option value="business_owner">Business owner</option>
              </select>
            </label>
          </div>
        ) : null}

        {error ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-[12.5px] text-danger">{error}</p> : null}
        {notice ? <p className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-[12.5px] text-ink-soft">{notice}</p> : null}

        <Button type="submit" disabled={busy} className="w-full">
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {busy ? "Working" : copy.cta}
        </Button>
      </form>

      <p className="mt-4 text-center text-[12.5px] text-ink-muted">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href="/register" className="font-medium text-accent underline-offset-2 hover:underline">
              Create an account
            </Link>
            {" · "}
            <Link href="/forgot" className="font-medium text-accent underline-offset-2 hover:underline">
              Forgot password
            </Link>
          </>
        ) : (
          <>
            Already registered?{" "}
            <Link href="/login" className="font-medium text-accent underline-offset-2 hover:underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
