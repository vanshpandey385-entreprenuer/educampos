"use client";

import type { ReactNode } from "react";
import { usePageContext } from "./usePageContext";
import type { Student, Teacher } from "@shared/domain";

type Go = (pageId: string) => void;

interface Props {
  /** Shown to platform staff. */
  superAdmin?: (c: { go: Go }) => ReactNode;
  /** Shown to the school administrator. `classes` is every class in the school. */
  admin?: (c: { go: Go; classes: string[] }) => ReactNode;
  /** Shown to a teacher. */
  teacher?: (c: { go: Go; teacher: Teacher }) => ReactNode;
  /** Shown to a student or parent. `isParent` turns on parent-only actions. */
  family?: (c: { go: Go; student: Student; isParent: boolean }) => ReactNode;
}

/**
 * One address (for example /attendance) is used by several roles, but each role sees its own screen.
 * Every page file under src/app/(workspace) says here which screen each role gets.
 * A role that is not listed never reaches the page: the workspace layout sends it back to /dashboard.
 */
export function RoleView({ superAdmin, admin, teacher, family }: Props) {
  const { session, classes, go, teacher: me, student, isParent } = usePageContext();
  if (!session) return null;
  if (session.role === "Super Admin") return <>{superAdmin?.({ go })}</>;
  if (session.role === "Admin") return <>{admin?.({ go, classes })}</>;
  if (session.role === "Teacher") return <>{me ? teacher?.({ go, teacher: me }) : null}</>;
  return <>{student ? family?.({ go, student, isParent }) : null}</>;
}
