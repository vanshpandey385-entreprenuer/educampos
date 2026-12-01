"use client";

import { SchoolsView } from "@/features/platform/components/SchoolsView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView superAdmin={() => <SchoolsView pendingOnly />} />;
}
