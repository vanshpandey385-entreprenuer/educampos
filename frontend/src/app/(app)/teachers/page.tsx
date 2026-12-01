"use client";

import { TeachersView } from "@/features/teachers/components/TeachersView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView admin={() => <TeachersView />} />;
}
