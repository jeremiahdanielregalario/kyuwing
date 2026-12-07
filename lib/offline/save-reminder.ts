import type { EngineGameDay } from "@/lib/board-engine/types";
import { minutesLeftInReservation } from "@/lib/datetime";

/** Minutes before the reservation ends when an offline device is reminded to connect. */
export const SAVE_REMINDER_MINUTES = 30;

/**
 * True when an offline device should be reminded to connect before the game day closes: the
 * game day is live, today, and its reservation ends within SAVE_REMINDER_MINUTES (or has ended).
 */
export function needsSaveReminder(
  gameDay: Pick<EngineGameDay, "status" | "courtPlan" | "date">,
  online: boolean,
  now: Date,
): boolean {
  if (online || gameDay.status !== "LIVE") return false;
  const left = minutesLeftInReservation(gameDay.courtPlan, gameDay.date, now);
  return left !== null && left <= SAVE_REMINDER_MINUTES;
}
