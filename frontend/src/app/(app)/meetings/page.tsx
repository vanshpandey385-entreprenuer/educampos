"use client";

import { MeetingsView } from "@/features/meetings/components/MeetingsView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView
      teacher={({ teacher }) => <MeetingsView mode="teacher" teacherId={teacher.id} />}
      family={({ student, isParent }) => (
        <MeetingsView mode="family" studentId={student.id} canBook={isParent} />
      )}
    />
  );
}
