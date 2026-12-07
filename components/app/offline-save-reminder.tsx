"use client";

import * as React from "react";
import { CloudUpload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useClock } from "@/components/app/live-clock";
import type { EngineGameDay } from "@/lib/board-engine/types";
import { minutesLeftInReservation } from "@/lib/datetime";
import type { SyncStatus } from "@/lib/offline/game-day-sync";
import { needsSaveReminder } from "@/lib/offline/save-reminder";

const storageKey = (gameDayId: string) => `kyuwing:offline-save-reminder:${gameDayId}`;
const listeners = new Set<() => void>();
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};
function readSeen(gameDayId: string): boolean {
  try {
    return window.localStorage.getItem(storageKey(gameDayId)) !== null;
  } catch {
    return false;
  }
}
function markSeen(gameDayId: string) {
  try {
    window.localStorage.setItem(storageKey(gameDayId), String(Date.now()));
  } catch {
    // Private mode: the reminder may show again on the next page, which is harmless.
  }
  listeners.forEach((notify) => notify());
}

/**
 * Pops up once per game day on this device when the queue master is offline with 30 minutes
 * or less of the reservation left: changes made offline reach the web app (reports, fees, the
 * live link, other devices) only after the device connects again.
 */
export function OfflineSaveReminder({ gameDay, status }: { gameDay: EngineGameDay; status: SyncStatus }) {
  const now = useClock(15_000);
  const seen = React.useSyncExternalStore(
    subscribe,
    () => readSeen(gameDay.id),
    () => true,
  );
  const due = now > 0 && !seen && needsSaveReminder(gameDay, status.online, new Date(now));
  const left = now > 0 ? minutesLeftInReservation(gameDay.courtPlan, gameDay.date, new Date(now)) : null;
  const close = () => markSeen(gameDay.id);
  const changes =
    status.pending > 0
      ? `${status.pending} ${status.pending === 1 ? "change is" : "changes are"} saved only on this device`
      : "Changes you make now are saved only on this device";

  return (
    <Modal
      open={due}
      onClose={close}
      title={left !== null && left > 0 ? `${left} minutes left: connect to save` : "Connect to save"}
      size="sm"
      className="sm:max-w-md"
      footer={
        <Button autoFocus onClick={close}>
          OK, I&apos;ll connect
        </Button>
      }
    >
      <div className="flex gap-3">
        <span className="bg-lime/25 text-forest-deep grid h-10 w-10 shrink-0 place-items-center rounded-full">
          <CloudUpload className="h-5 w-5" />
        </span>
        <div className="text-ink-soft space-y-2 text-[14px] leading-relaxed">
          <p>You&apos;re offline and the reservation ends soon. {changes}, not on the web app yet.</p>
          <p>
            <span className="text-ink font-semibold">
              Connect to the internet (Wi-Fi or mobile data) before you leave
            </span>{" "}
            and keep this page open until it says{" "}
            <span className="text-ink font-semibold">Saved · live on all devices</span>. Then end the game
            day.
          </p>
          <p className="text-muted text-[13px]">
            Until then, the games, payments and check-ins from this device are missing from the reports and
            fees, and they can be lost if another device takes over the board.
          </p>
        </div>
      </div>
    </Modal>
  );
}
