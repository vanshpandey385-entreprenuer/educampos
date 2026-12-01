"use client";

import { ErrorState } from "@/shared/components";
import { useAppStore } from "@/store/AppStore";

/**
 * Returns the loading spinner or the "could not reach the server" screen, or null when ready.
 */
export function useBootScreen() {
  const { ready, loadFailed } = useAppStore();
  if (!ready) {
    return (
      <div className="boot">
        <span className="spinner dark" />
      </div>
    );
  }
  if (loadFailed) {
    return (
      <div className="boot">
        <ErrorState
          title="Could not reach the server"
          text="Check your internet connection and try again."
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }
  return null;
}
