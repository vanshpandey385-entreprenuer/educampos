"use client";

import { SettingsView } from "@/features/settings/components/SettingsView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView admin={() => <SettingsView />} />;
}
