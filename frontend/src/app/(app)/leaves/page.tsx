"use client";

import { LeavesView } from "@/features/leaves/components/LeavesView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView
      admin={() => <LeavesView mode="admin" />}
      teacher={({ teacher }) => <LeavesView mode="teacher" personName={teacher.name} cls={teacher.dept} />}
      family={({ student }) => <LeavesView mode="family" studentId={student.id} />}
    />
  );
}
