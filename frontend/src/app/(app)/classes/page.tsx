"use client";

import { ClassesView } from "@/features/classes/components/ClassesView";
import { MyClasses } from "@/features/teachers/components/MyClasses";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView admin={() => <ClassesView />} teacher={({ teacher }) => <MyClasses teacherId={teacher.id} />} />
  );
}
