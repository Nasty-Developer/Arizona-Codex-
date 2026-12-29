"use client";

import type { ReactNode } from "react";
import { DemoProvider } from "@/lib/store/demo-store";
import { SearchProvider } from "@/components/layout/search-context";
import { ToastProvider } from "@/components/ui/toast";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <DemoProvider>
      <ToastProvider><SearchProvider>{children}</SearchProvider></ToastProvider>
    </DemoProvider>
  );
}
