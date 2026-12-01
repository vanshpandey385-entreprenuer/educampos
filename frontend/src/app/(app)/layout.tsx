"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { navFor } from "@/config/navigation";
import { DASHBOARD_PATH, LOGIN_PATH, pathToPageId } from "@/config/paths";
import { StudentProfileProvider } from "@/features/students/components/StudentProfileProvider";
import { useBootScreen } from "@/shared/layout/BootScreen";
import { Shell } from "@/shared/layout/Shell";
import { useAppStore } from "@/store/AppStore";

/**
 * The frame around every signed-in page: sidebar and top bar (Shell).
 * It stays on screen while pages change, and it keeps people out of pages they should not see:
 *  - signed out            -> /login
 *  - a page this role does not have, or that the school switched off -> /dashboard
 */
export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, data } = useAppStore();
  const boot = useBootScreen();

  const pageId = pathToPageId(pathname);
  const school = data.schools.find((s) => s.id === session?.schoolId);
  const allowed = session
    ? navFor(session.role, school).some((section) => section.items.some((item) => item.id === pageId))
    : false;

  useEffect(() => {
    if (boot) return;
    if (!session) router.replace(LOGIN_PATH);
    else if (!allowed) router.replace(DASHBOARD_PATH);
  }, [boot, session, allowed, router]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  if (boot) return boot;
  if (!session || !allowed) return null;

  return (
    <StudentProfileProvider>
      <Shell>{children}</Shell>
    </StudentProfileProvider>
  );
}
