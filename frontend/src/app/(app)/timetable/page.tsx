"use client";

import { TimetableView } from "@/features/timetable/components/TimetableView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView
      admin={({ classes }) => <TimetableView classes={classes} canArrange />}
      teacher={({ teacher }) => <TimetableView classes={teacher.classes} teacherId={teacher.id} />}
      family={({ student }) => <TimetableView classes={[student.cls]} />}
    />
  );
}
