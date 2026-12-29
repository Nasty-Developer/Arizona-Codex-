import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/api/server";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage() {
  const user = await currentUser();
  if (user) redirect("/account");
  return (
    <div className="container-page py-14">
      <AuthForm mode="register" />
    </div>
  );
}
