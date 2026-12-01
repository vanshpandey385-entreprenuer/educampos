"use client";

import { HomeworkView } from "@/features/homework/components/HomeworkView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView
      teacher={({ teacher }) => (
        <HomeworkView mode="teacher" classes={teacher.classes} teacherName={teacher.name} />
      )}
      family={({ student, isParent }) => (
        <HomeworkView mode={isParent ? "parent" : "student"} classes={[student.cls]} studentId={student.id} />
      )}
    />
  );
}
