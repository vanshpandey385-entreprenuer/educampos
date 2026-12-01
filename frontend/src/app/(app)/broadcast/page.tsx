"use client";

import { BroadcastView } from "@/features/platform/components/BroadcastView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView superAdmin={() => <BroadcastView />} />;
}
