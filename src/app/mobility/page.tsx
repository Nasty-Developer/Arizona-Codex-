import type { Metadata } from "next";
import { MobilityView } from "@/components/mobility/mobility-view";

export const metadata: Metadata = {
  title: "Mobility",
  description: "Conceptual ride and transport discovery with manual sample areas.",
};

export default function MobilityPage() {
  return <MobilityView />;
}
