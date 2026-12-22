/** The size, in CSS pixels, of the icon shown before each parked tab's title. */
const FAVICON_SIZE = 16;

/**
 * The address of a page's icon in Chrome's own icon cache, served to parkd under its own
 * origin. `base` is `chrome.runtime.getURL("/_favicon/")`. parkd never asks the site itself.
 */
export function faviconUrl(pageUrl: string, base: string): string {
  const url = new URL(base);
  url.searchParams.set("pageUrl", pageUrl);
  url.searchParams.set("size", String(FAVICON_SIZE));
  return url.toString();
}
