"use client";

import { ResourcesView } from "@/features/resources/components/ResourcesView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView
      admin={() => <ResourcesView canPost byName="School Admin" />}
      teacher={({ teacher }) => <ResourcesView classes={teacher.classes} canPost byName={teacher.name} />}
      family={({ student }) => <ResourcesView classes={[student.cls]} />}
    />
  );
}
