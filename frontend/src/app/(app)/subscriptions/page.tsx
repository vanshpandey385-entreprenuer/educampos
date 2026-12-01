"use client";

import { SubscriptionsView } from "@/features/platform/components/SubscriptionsView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView superAdmin={() => <SubscriptionsView />} />;
}
