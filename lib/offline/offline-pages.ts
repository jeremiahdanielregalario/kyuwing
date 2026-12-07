/**
 * Which pages open without signal. The service worker (public/sw.js) keeps a copy of a game
 * day's board, Fees and Sign-ups once they have loaded; every other page needs the internet.
 * Keep these in step with `isOfflinePage`, `PAGE_CACHE` and `LAST_BOARD_KEY` in public/sw.js.
 */
export const PAGE_CACHE = "kyuwing-pages";
/** In PAGE_CACHE: the last board opened, where /app goes without signal. */
export const LAST_BOARD_KEY = "/__kyuwing/last-board";

const OFFLINE_PAGE = /^\/app\/gamedays\/[^/]+(\/(fees|signups))?\/?$/;

/**
 * The PAGE_CACHE entry a link needs to open offline, or null when the page is never kept
 * (it always needs the internet).
 */
export function offlineCopyKey(pathname: string): string | null {
  if (pathname === "/app" || pathname === "/app/") return LAST_BOARD_KEY;
  return OFFLINE_PAGE.test(pathname) ? pathname.replace(/\/$/, "") : null;
}

/** True when this device has a copy of the page and can open it without signal. */
export async function hasOfflineCopy(url: URL): Promise<boolean> {
  const key = offlineCopyKey(url.pathname);
  if (!key || typeof caches === "undefined") return false;
  try {
    const cache = await caches.open(PAGE_CACHE);
    return Boolean(await cache.match(new URL(key, url.origin).href));
  } catch {
    return false;
  }
}
