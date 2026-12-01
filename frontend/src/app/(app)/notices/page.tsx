"use client";

import { Notices } from "@/features/notices/components/Notices";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView
      admin={() => <Notices canEdit />}
      teacher={({ teacher }) => <Notices canEdit={false} viewer="teacher" />}
      family={({ student }) => <Notices canEdit={false} viewer="family" />}
    />
  );
}
