import type { Metadata } from "next";
import { HelpView } from "@/components/account/help-view";

export const metadata: Metadata = {
  title: "Help",
  description: "Prototype help centre with a sample assistance request.",
};

export default function HelpPage() {
  return <HelpView />;
}
