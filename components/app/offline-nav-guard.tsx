"use client";

import * as React from "react";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { seemsOffline } from "@/lib/offline/connection";
import { hasOfflineCopy } from "@/lib/offline/offline-pages";

/**
 * Without signal, only a game day's board, Fees and Sign-ups open (from the copy kept on this
 * device). A link to any other page (Players, Reports, Settings, …) would end on a bare
 * "You're offline" page and leave the board behind, so while offline every link is checked
 * first: a page with a copy opens, any other shows a warning that it needs the internet.
 */
export function OfflineNavGuard() {
  const [blocked, setBlocked] = React.useState<string | null>(null);

  React.useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      if (!seemsOffline()) return;

      // Hold the link (and Next's own handler) until we know the page can open offline.
      event.preventDefault();
      event.stopPropagation();
      const name = link.textContent?.replace(/\s+/g, " ").trim() || "This page";
      void hasOfflineCopy(url).then((kept) => {
        if (kept) window.location.assign(url.href);
        else setBlocked(name.replace(/\s*\d+$/, ""));
      });
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  return (
    <Modal
      open={blocked !== null}
      onClose={() => setBlocked(null)}
      title="Internet needed"
      size="sm"
      className="sm:max-w-md"
      footer={
        <Button autoFocus onClick={() => setBlocked(null)}>
          OK
        </Button>
      }
    >
      <div className="flex gap-3">
        <span className="bg-coral/10 text-coral grid h-10 w-10 shrink-0 place-items-center rounded-full">
          <WifiOff className="h-5 w-5" />
        </span>
        <div className="text-ink-soft space-y-2 text-[14px] leading-relaxed">
          <p>
            <span className="text-ink font-semibold">{blocked}</span> hasn&apos;t been loaded on this device,
            and this device is offline. Connect to the internet (Wi-Fi or mobile data) to open it.
          </p>
          <p className="text-muted text-[13px]">
            Without signal you can keep using the game day&apos;s Queue board, Fees and Sign-ups. Your changes
            are kept on this device.
          </p>
        </div>
      </div>
    </Modal>
  );
}
