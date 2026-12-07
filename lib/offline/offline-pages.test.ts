import { describe, expect, it } from "vitest";
import { LAST_BOARD_KEY, offlineCopyKey } from "./offline-pages";

describe("offlineCopyKey", () => {
  it("keeps a game day's board, Fees and Sign-ups", () => {
    expect(offlineCopyKey("/app/gamedays/abc")).toBe("/app/gamedays/abc");
    expect(offlineCopyKey("/app/gamedays/abc/")).toBe("/app/gamedays/abc");
    expect(offlineCopyKey("/app/gamedays/abc/fees")).toBe("/app/gamedays/abc/fees");
    expect(offlineCopyKey("/app/gamedays/abc/signups")).toBe("/app/gamedays/abc/signups");
  });

  it("sends /app to the last board opened", () => {
    expect(offlineCopyKey("/app")).toBe(LAST_BOARD_KEY);
    expect(offlineCopyKey("/app/")).toBe(LAST_BOARD_KEY);
  });

  it("never keeps the other pages", () => {
    for (const path of [
      "/app/players",
      "/app/gamedays",
      "/app/venues",
      "/app/guide",
      "/app/gamedays/abc/reports",
      "/app/gamedays/abc/settings",
      "/api/gamedays/abc/export",
      "/",
    ])
      expect(offlineCopyKey(path)).toBeNull();
  });
});
