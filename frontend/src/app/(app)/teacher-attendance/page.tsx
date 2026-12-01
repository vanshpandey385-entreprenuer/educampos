"use client";

import { TeacherAttendance } from "@/features/attendance/components/TeacherAttendance";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView admin={() => <TeacherAttendance />} />;
}
