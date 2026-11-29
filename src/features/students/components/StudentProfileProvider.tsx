"use client";

import { ReactNode, createContext, useCallback, useContext, useMemo, useState } from "react";
import { useAppStore } from "@/store/AppStore";
import { StudentDetail } from "./StudentDetail";

interface StudentProfileApi {
  /** Opens the profile window of one student. */
  openStudent: (studentId: number) => void;
}

const StudentProfileContext = createContext<StudentProfileApi>({ openStudent: () => undefined });

/**
 * Lets any screen open a student's profile.
 * The window is drawn here, once, so every screen can use it without drawing its own.
 */
export function StudentProfileProvider({ children }: { children: ReactNode }) {
  const { data } = useAppStore();
  const [openId, setOpenId] = useState<number | null>(null);

  const openStudent = useCallback((studentId: number) => setOpenId(studentId), []);
  const api = useMemo(() => ({ openStudent }), [openStudent]);

  const student = openId == null ? undefined : data.students.find((s) => s.id === openId);

  return (
    <StudentProfileContext.Provider value={api}>
      {children}
      {student && <StudentDetail student={student} onClose={() => setOpenId(null)} />}
    </StudentProfileContext.Provider>
  );
}

export function useStudentProfile() {
  return useContext(StudentProfileContext);
}

/**
 * A student's name.
 * For the School Admin it is a button that opens the student's profile.
 * For everybody else it is plain text.
 */
export function StudentName({ id, name }: { id: number | undefined; name: string }) {
  const { session } = useAppStore();
  const { openStudent } = useStudentProfile();

  if (session?.role !== "Admin" || id == null) return <>{name}</>;

  return (
    <button
      type="button"
      className="name-link"
      title={`Open ${name}'s profile`}
      onClick={(event) => {
        // A table row may also open the profile when clicked; only one window should open.
        event.stopPropagation();
        openStudent(id);
      }}
    >
      {name}
    </button>
  );
}
