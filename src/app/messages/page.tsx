import type { Metadata } from "next";
import { NotConnected } from "@/components/ui/not-connected";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <NotConnected
      title="Messages are not connected yet"
      body="Enquiries and business replies are working today. A full inbox needs a messaging service on top of them, so this page shows nothing rather than fake threads."
    />
  );
}
