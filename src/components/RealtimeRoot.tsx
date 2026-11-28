"use client";

import { useState, type ReactNode } from "react";
import { createRealtimeClient } from "@neon/realtime/client";
import { RealtimeProvider } from "@neon/realtime-react";

interface RealtimeRootProps {
  children: ReactNode;
  realtimeUrl?: string;
}

export function RealtimeRoot({ children, realtimeUrl }: RealtimeRootProps) {
  const url = process.env.NEXT_PUBLIC_NEON_REALTIME_URL || realtimeUrl || "";

  const [client] = useState(() =>
    createRealtimeClient({
      url,
    })
  );

  if (!url) {
    return <>{children}</>;
  }

  return <RealtimeProvider client={client}>{children}</RealtimeProvider>;
}
