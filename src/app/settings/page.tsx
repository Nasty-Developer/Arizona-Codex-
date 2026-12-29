import type { Metadata } from "next";
import { SettingsView } from "@/components/account/settings-view";

export const metadata: Metadata = { title: "Settings", description: "Preferences and demo data controls." };

export default function SettingsPage() {
  return <SettingsView />;
}
