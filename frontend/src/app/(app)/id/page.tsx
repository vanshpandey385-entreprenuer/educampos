"use client";

import { DigitalId } from "@/features/students/components/DigitalId";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView family={({ student }) => <DigitalId studentId={student.id} />} />;
}
