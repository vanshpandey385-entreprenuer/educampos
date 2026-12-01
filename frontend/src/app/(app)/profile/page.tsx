"use client";

import { ProfileView } from "@/features/students/components/ProfileView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView family={({ student, isParent }) => <ProfileView studentId={student.id} parent={isParent} />} />
  );
}
