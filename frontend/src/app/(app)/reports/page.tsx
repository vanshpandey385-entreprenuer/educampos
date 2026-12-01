"use client";

import { ReportsView } from "@/features/reports/components/ReportsView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView admin={() => <ReportsView />} />;
}
