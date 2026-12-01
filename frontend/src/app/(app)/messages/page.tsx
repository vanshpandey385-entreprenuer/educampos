"use client";

import { MessagesView } from "@/features/messages/components/MessagesView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return (
    <RoleView
      teacher={({ teacher }) => <MessagesView mode="teacher" teacherId={teacher.id} />}
      family={({ student }) => <MessagesView mode="family" studentId={student.id} />}
    />
  );
}
