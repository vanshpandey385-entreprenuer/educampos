"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DASHBOARD_PATH } from "@/config/paths";
import { Login } from "@/features/auth/components/Login";
import { useBootScreen } from "@/shared/layout/BootScreen";
import { useAppStore } from "@/store/AppStore";

/** /login. Someone who is already signed in (or who has just signed in) is sent to /dashboard. */
export default function LoginPage() {
  const router = useRouter();
  const { session } = useAppStore();
  const boot = useBootScreen();

  useEffect(() => {
    if (session) router.replace(DASHBOARD_PATH);
  }, [session, router]);

  if (boot) return boot;
  return session ? null : <Login />;
}
