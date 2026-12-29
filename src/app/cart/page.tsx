import type { Metadata } from "next";
import { CartView } from "@/components/account/cart-view";

export const metadata: Metadata = { title: "Cart", description: "Demo cart and simulated checkout review." };

export default function CartPage() {
  return <CartView />;
}
