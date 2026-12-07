/**
 * Whether this device can reach the web app right now, as best the page knows. The browser's
 * own `navigator.onLine` only notices a missing connection, not a dead one (Wi-Fi with no
 * internet), so an open game day page also reports whether its last request got through.
 */
let serverReachable: boolean | null = null;

/** Called by the game day sync after each request (see lib/offline/game-day-sync.ts). */
export function reportServerReach(online: boolean) {
  serverReachable = online;
}

/** Called when the game day page closes: its last answer says nothing about the next page. */
export function forgetServerReach() {
  serverReachable = null;
}

export function seemsOffline(): boolean {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  return serverReachable === false;
}
