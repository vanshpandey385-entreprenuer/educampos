"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { pageIdToPath } from "@/config/paths";
import { useClasses } from "@/features/classes/hooks/useClasses";
import { useAppStore } from "@/store/AppStore";

/** Returns `go(pageId)`: opens a menu page by its id, for example go("fees") opens /fees. */
export function useGo() {
  const router = useRouter();
  return useCallback((pageId: string) => router.push(pageIdToPath(pageId)), [router]);
}

/** Everything a page needs to know about who is signed in. */
export function usePageContext() {
  const { session, data } = useAppStore();
  const classes = useClasses();
  const go = useGo();
  const teacher = data.teachers.find((t) => t.id === session?.teacherId);
  const student = data.students.find((s) => s.id === session?.studentId);
  return { session, classes, go, teacher, student, isParent: Boolean(session?.isParentAccount) };
}
