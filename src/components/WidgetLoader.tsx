"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { withMqcBasePath } from "@/lib/base-path";
import { usePathname } from "next/navigation";

function toggleWidgetDom(visible: boolean) {
  const fab = document.querySelector<HTMLElement>(".jp-widget-fab");
  const win = document.querySelector<HTMLElement>(".jp-widget-window");
  const callout = document.querySelector<HTMLElement>(".jp-widget-callout");
  if (fab) fab.style.display = visible ? "" : "none";
  if (win) win.style.display = visible ? "" : "none";
  if (callout) callout.style.display = visible ? "" : "none";
}

export function WidgetLoader() {
  const pathname = usePathname();
  const isLogin = Boolean(pathname?.startsWith("/login"));
  const [chatEnabled, setChatEnabled] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (isLogin) {
      toggleWidgetDom(false);
      return () => {
        cancelled = true;
      };
    }

    fetch(withMqcBasePath("/api/public-config"), { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return false;
        const data = (await res.json()) as { chatJpEnabled?: unknown };
        return data?.chatJpEnabled === true;
      })
      .catch(() => false)
      .then((enabled) => {
        if (cancelled) return;
        setChatEnabled(enabled);
        toggleWidgetDom(enabled);
      });

    return () => {
      cancelled = true;
    };
  }, [isLogin]);

  if (isLogin || !chatEnabled) {
    return null;
  }

  return (
    <Script
      src={withMqcBasePath("/jp-chat-widget.js?v=20261118_callout2")}
      data-endpoint={withMqcBasePath("/api/widget-chat")}
      strategy="afterInteractive"
    />
  );
}
