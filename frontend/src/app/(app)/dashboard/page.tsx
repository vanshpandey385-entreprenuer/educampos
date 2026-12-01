"use client";

import { AdminOverview } from "@/features/dashboard/components/AdminOverview";
import { ParentOverview } from "@/features/dashboard/components/ParentOverview";
import { StudentOverview } from "@/features/dashboard/components/StudentOverview";
import { SuperOverview } from "@/features/dashboard/components/SuperOverview";
import { TeacherOverview } from "@/features/dashboard/components/TeacherOverview";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView
      superAdmin={({ go }) => <SuperOverview go={go} />}
      admin={({ go }) => <AdminOverview go={go} />}
      teacher={({ go, teacher }) => <TeacherOverview teacherId={teacher.id} go={go} />}
      family={({ go, student, isParent }) =>
        isParent ? (
          <ParentOverview studentId={student.id} go={go} />
        ) : (
          <StudentOverview studentId={student.id} go={go} />
        )
      }
    />
  );
}
