"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PrimeReactProvider } from "primereact/api";
import { useState } from "react";
import { NuqsAdapter } from "nuqs/adapters/next/app";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <>
      <QueryClientProvider client={queryClient}>
        <PrimeReactProvider>
          <NuqsAdapter>{children}</NuqsAdapter>
        </PrimeReactProvider>
      </QueryClientProvider>
    </>
  );
}
