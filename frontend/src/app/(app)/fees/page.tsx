"use client";

import { FeesView } from "@/features/fees/components/FeesView";
import { StudentFees } from "@/features/fees/components/StudentFees";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView admin={() => <FeesView />} family={({ student }) => <StudentFees studentId={student.id} />} />
  );
}
