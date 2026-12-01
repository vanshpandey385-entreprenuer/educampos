"use client";

import { CampusView } from "@/features/campus/components/CampusView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView family={({ student }) => <CampusView studentId={student.id} />} />;
}
