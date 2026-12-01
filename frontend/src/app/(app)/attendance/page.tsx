"use client";

import { AttendanceCalendar } from "@/features/attendance/components/AttendanceCalendar";
import { Register } from "@/features/attendance/components/Register";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView
      admin={({ classes }) => <Register classes={classes} />}
      teacher={({ teacher }) => <Register classes={teacher.classes} />}
      family={({ student }) => <AttendanceCalendar studentId={student.id} />}
    />
  );
}
