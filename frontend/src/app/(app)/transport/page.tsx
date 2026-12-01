"use client";

import { TransportAdmin } from "@/features/transport/components/TransportAdmin";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView admin={() => <TransportAdmin />} />;
}
