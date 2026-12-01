"use client";

import { AdmissionView } from "@/features/students/components/AdmissionView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView admin={({ go }) => <AdmissionView go={go} />} />;
}
