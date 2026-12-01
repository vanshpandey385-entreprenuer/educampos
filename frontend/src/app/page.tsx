"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DASHBOARD_PATH, LOGIN_PATH } from "@/config/paths";
import { useBootScreen } from "@/shared/layout/BootScreen";
import { useAppStore } from "@/store/AppStore";

/** The home address "/": signed-in people go to their dashboard, everyone else to the sign-in page. */
export default function HomePage() {
  const router = useRouter();
  const { ready, loadFailed, session } = useAppStore();
  const boot = useBootScreen();

  useEffect(() => {
    if (ready && !loadFailed) router.replace(session ? DASHBOARD_PATH : LOGIN_PATH);
  }, [ready, loadFailed, session, router]);

  return boot ?? null;
}
