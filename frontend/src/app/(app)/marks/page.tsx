"use client";

import { MarksView } from "@/features/results/components/MarksView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView teacher={({ teacher }) => <MarksView teacherId={teacher.id} />} />;
}
