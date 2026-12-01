"use client";

import { SupportView } from "@/features/platform/components/SupportView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView superAdmin={() => <SupportView />} />;
}
