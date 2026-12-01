"use client";

import { ExamsView } from "@/features/exams/components/ExamsView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView
      admin={({ classes }) => <ExamsView classes={classes} canEdit />}
      teacher={({ teacher }) => <ExamsView classes={teacher.classes} />}
      family={({ student }) => <ExamsView classes={[student.cls]} />}
    />
  );
}
