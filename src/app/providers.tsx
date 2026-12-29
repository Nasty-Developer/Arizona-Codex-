"use client";

import type { ReactNode } from "react";
import { DemoProvider } from "@/lib/store/demo-store";
import { ToastProvider } from "@/components/ui/toast";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <DemoProvider>
      <ToastProvider>{children}</ToastProvider>
    </DemoProvider>
  );
}
