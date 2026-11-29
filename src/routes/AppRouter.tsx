"use client";

import { useEffect } from "react";
import { navFor } from "@/config/navigation";
import { LOGIN_PATH } from "@/config/paths";
import { Login } from "@/features/auth/components/Login";
import { useClasses } from "@/features/classes/hooks/useClasses";
import { ErrorState } from "@/shared/components";
import { StudentProfileProvider } from "@/features/students/components/StudentProfileProvider";
import { Shell } from "@/shared/layout/Shell";
import { useAppStore } from "@/store/AppStore";
import { adminRoutes } from "./adminRoutes";
import { familyRoutes } from "./familyRoutes";
import { superAdminRoutes } from "./superAdminRoutes";
import { teacherRoutes } from "./teacherRoutes";
import type { RouteTable } from "./types";
import { useCurrentPage, useSyncAddress } from "./useCurrentPage";

/** Chooses the route table for the signed-in role. */
function routesFor(
  session: NonNullable<ReturnType<typeof useAppStore>["session"]>,
  data: ReturnType<typeof useAppStore>["data"],
  go: (id: string) => void,
  allClasses: string[],
): RouteTable {
  if (session.role === "Super Admin") return superAdminRoutes(go);
  if (session.role === "Admin") return adminRoutes(go, allClasses);

  if (session.role === "Teacher") {
    const teacher = data.teachers.find((t) => t.id === session.teacherId);
    return teacher ? teacherRoutes(teacher, go) : {};
  }

  const student = data.students.find((s) => s.id === session.studentId);
  return student ? familyRoutes(student, Boolean(session.isParentAccount), go) : {};
}

/** The signed-in app: sidebar, top bar and the current page. */
function Workspace() {
  const { session, data } = useAppStore();
  const allClasses = useClasses();
  const [activePage, go] = useCurrentPage(session?.landing ?? "overview");

  // An address that names a page this role does not have falls back to the overview.
  const school = data.schools.find((s) => s.id === session?.schoolId);
  const menuIds = session
    ? navFor(session.role, school).flatMap((section) => section.items.map((item) => item.id))
    : [];
  const pageId = menuIds.includes(activePage) ? activePage : "overview";

  // The address bar always shows the page that is open, for example /fees.
  useSyncAddress(pageId);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pageId]);

  if (!session) return null;

  const routes = routesFor(session, data, go, allClasses);

  return (
    <StudentProfileProvider>
      <Shell active={pageId} go={go}>
        {routes[pageId] ?? null}
      </Shell>
    </StudentProfileProvider>
  );
}

/** The sign-in page. Its address is /login, whatever address was typed. */
function SignedOut() {
  useEffect(() => {
    if (window.location.pathname !== LOGIN_PATH) window.history.replaceState(null, "", LOGIN_PATH);
  }, []);
  return <Login />;
}

/** Shows a spinner while loading, the login page when signed out, and the workspace when signed in. */
export function AppRouter() {
  const { ready, loadFailed, session } = useAppStore();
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
  return session ? <Workspace /> : <SignedOut />;
}
