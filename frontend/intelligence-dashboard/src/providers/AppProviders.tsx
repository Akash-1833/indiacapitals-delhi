"use client";

import React from "react";
import { DataContextProvider } from "./DataContext";
import { liveDataProvider } from "./LiveDataProvider";
import { mockDataProvider } from "./MockDataProvider";

/**
 * AppProviders — Client-side wrapper that provides all context providers.
 *
 * layout.tsx is a Server Component (exports `metadata`), so we can't use
 * client-only context providers there directly. This component bridges the gap.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <DataContextProvider
      liveProvider={liveDataProvider}
      mockProvider={mockDataProvider}
    >
      {children}
    </DataContextProvider>
  );
}
