"use client";

import { ResultsView } from "@/features/results/components/ResultsView";
import { RoleView } from "@/shared/routing/RoleView";

export default function Page() {
  return <RoleView family={({ student }) => <ResultsView studentId={student.id} />} />;
}
