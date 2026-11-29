"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LOGIN_PATH, pageIdToPath, pathToPageId } from "@/config/paths";

/**
 * Keeps the open page and the browser address in step.
 *
 *  - Opening /fees (or refreshing on it) shows the Fees page.
 *  - Clicking a menu item changes the address, so the Back button works.
 *
 * `landing` is the page to open when the address does not name a page (for example right after sign-in).
 * Returns the page id and a `go(id)` function.
 */
export function useCurrentPage(landing: string): [string, (id: string) => void] {
  const [pageId, setPageId] = useState(() => {
    const fromUrl = pathToPageId(window.location.pathname);
    return !fromUrl || pathToPageId(LOGIN_PATH) === fromUrl ? landing : fromUrl;
  });

  // The Back and Forward buttons.
  useEffect(() => {
    const onPopState = () => setPageId(pathToPageId(window.location.pathname) || landing);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [landing]);

  // The page that is open right now, so `go` can skip a click on the page we are already on.
  const openPage = useRef(pageId);
  openPage.current = pageId;

  const go = useCallback((id: string) => {
    if (openPage.current === id) return;
    window.history.pushState(null, "", pageIdToPath(id));
    openPage.current = id;
    setPageId(id);
  }, []);

  return [pageId, go];
}

/** Makes the address match the page that is really shown (after a bad address is corrected). */
export function useSyncAddress(shownPageId: string) {
  useEffect(() => {
    const wanted = pageIdToPath(shownPageId);
    if (window.location.pathname !== wanted) window.history.replaceState(null, "", wanted);
  }, [shownPageId]);
}
