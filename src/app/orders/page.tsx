import type { Metadata } from "next";
import { NotConnected } from "@/components/ui/not-connected";

export const metadata: Metadata = { title: "Order history" };

export default function OrdersPage() {
  return (
    <NotConnected
      title="Order history is not connected yet"
      body="Bookings, saved businesses and notifications are live in your account. Product orders need the cart and payment provider wired before this page can show real data."
    />
  );
}
