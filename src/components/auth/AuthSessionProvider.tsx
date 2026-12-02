"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { MQC_AUTH_BASE_PATH } from "@/lib/base-path";

/** Wraps the app tree in NextAuth SessionProvider configured for MQC's subpath. */
export function AuthSessionProvider({ children }: { children: ReactNode }) {
  return <SessionProvider basePath={MQC_AUTH_BASE_PATH}>{children}</SessionProvider>;
}
