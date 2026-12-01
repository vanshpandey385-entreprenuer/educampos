"use client";

import { RemarksView } from "@/features/remarks/components/RemarksView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView teacher={({ teacher }) => <RemarksView teacherId={teacher.id} />} />;
}
