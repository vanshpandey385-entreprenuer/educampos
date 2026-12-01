"use client";

import { LibraryAdmin } from "@/features/library/components/LibraryAdmin";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView admin={() => <LibraryAdmin />} />;
}
