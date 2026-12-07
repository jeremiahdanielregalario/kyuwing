import { describe, expect, it } from "vitest";
import { needsSaveReminder } from "./save-reminder";

// 2026-12-08 in Manila; the reservation runs 18:00–22:00 Manila (10:00–14:00 UTC).
const gameDay = {
  status: "LIVE" as const,
  date: "2026-12-08T00:00:00.000Z",
  courtPlan: [{ id: "a", label: "Main", start: "18:00", end: "22:00", courts: 4 }],
};
const at = (manila: string) => new Date(`2026-12-08T${manila}:00+08:00`);

describe("needsSaveReminder", () => {
  it("reminds an offline device from 30 minutes before the reservation ends", () => {
    expect(needsSaveReminder(gameDay, false, at("21:29"))).toBe(false);
    expect(needsSaveReminder(gameDay, false, at("21:30"))).toBe(true);
    expect(needsSaveReminder(gameDay, false, at("21:55"))).toBe(true);
  });

  it("still reminds after the reservation has ended", () => {
    expect(needsSaveReminder(gameDay, false, at("22:20"))).toBe(true);
  });

  it("stays quiet online, on a game day that isn't live, or on another day", () => {
    expect(needsSaveReminder(gameDay, true, at("21:45"))).toBe(false);
    expect(needsSaveReminder({ ...gameDay, status: "COMPLETED" }, false, at("21:45"))).toBe(false);
    expect(needsSaveReminder({ ...gameDay, status: "DRAFT" }, false, at("21:45"))).toBe(false);
    expect(needsSaveReminder(gameDay, false, new Date("2026-12-09T21:45:00+08:00"))).toBe(false);
    expect(needsSaveReminder({ ...gameDay, courtPlan: [] }, false, at("21:45"))).toBe(false);
  });
});
