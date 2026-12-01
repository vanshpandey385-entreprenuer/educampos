"use client";

import { ClassAnalytics } from "@/features/analytics/components/ClassAnalytics";
import { PlatformAnalytics } from "@/features/platform/components/PlatformAnalytics";
import { SchoolAnalytics } from "@/features/analytics/components/SchoolAnalytics";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView
      superAdmin={() => <PlatformAnalytics />}
      admin={() => <SchoolAnalytics />}
      teacher={({ teacher }) => <ClassAnalytics teacherId={teacher.id} />}
    />
  );
}
