"use client";

import { Academics } from "@/features/events/components/Academics";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView admin={() => <Academics />} />;
}
