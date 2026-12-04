"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { ClinicProvider } from "@/lib/hooks/use-clinic";
import { LocaleProvider } from "@/lib/i18n/locale";
import { ThemeProvider } from "@/lib/theme/theme";
import { Toaster } from "@/components/ui/toaster";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LocaleProvider>
          <ClinicProvider>
            {children}
            <Toaster />
          </ClinicProvider>
        </LocaleProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
