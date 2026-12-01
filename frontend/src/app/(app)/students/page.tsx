"use client";

import { StudentsView } from "@/features/students/components/StudentsView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView admin={() => <StudentsView />} />;
}
