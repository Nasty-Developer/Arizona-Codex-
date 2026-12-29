import type { Metadata } from "next";
import { NotConnected } from "@/components/ui/not-connected";

export const metadata: Metadata = { title: "My requests" };

export default function RequestsPage() {
  return (
    <NotConnected
      title="Your enquiries live in your account"
      body="Every enquiry you send to a business is stored and answered there. This standalone list is retired so it never shows placeholder records."
    />
  );
}
