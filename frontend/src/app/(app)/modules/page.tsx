"use client";

import { ModulesView } from "@/features/platform/components/ModulesView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView superAdmin={() => <ModulesView />} />;
}
