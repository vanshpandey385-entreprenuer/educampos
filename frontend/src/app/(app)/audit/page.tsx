"use client";

import { AuditView } from "@/features/audit/components/AuditView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView superAdmin={() => <AuditView />} admin={() => <AuditView />} />;
}
