"use client";

import { IndianRupee } from "lucide-react";
import { useState } from "react";
import { useFeeStructure } from "@/features/fees/hooks/useFeeStructure";
import { Card, CardHead } from "@/shared/components";
import { gradeOfClass } from "@/config/school";
import { money } from "@/shared/lib/format";
import { Fee, FeeStructure } from "@/shared/types/domain";
import { useAppStore } from "@/store/AppStore";

/** What the Admin has typed for one class, before pressing Save. Text, so the box can be empty while typing. */
interface Draft {
  monthly: string;
  term: string;
}

/**
 * Admin only: set the fee of each class.
 *
 * The fee belongs to a class (grade), not a section: Class 6 has one fee for 6 A, 6 B, 6 C ...
 *  - "Monthly fee" is what parents see in their monthly fee schedule.
 *  - "Term fee" is the amount in the Fees register for every student of that class who has not paid.
 *    A student who has already paid keeps the amount that was paid.
 */
export function FeeStructureCard() {
  const { data, update, notify, log, session } = useAppStore();
  const { rows } = useFeeStructure();
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});

  const schoolId = session?.schoolId ?? 0;

  /** The value shown in a box: what is being typed, or else the saved fee. */
  const shown = (grade: number, field: keyof Draft): string => {
    const draft = drafts[grade]?.[field];
    if (draft !== undefined) return draft;
    const row = rows.find((r) => r.grade === grade);
    return String(field === "monthly" ? row?.monthly : row?.term);
  };

  const type = (grade: number, field: keyof Draft, value: string) => {
    const row = rows.find((r) => r.grade === grade)!;
    const current: Draft = drafts[grade] ?? { monthly: String(row.monthly), term: String(row.term) };
    setDrafts({ ...drafts, [grade]: { ...current, [field]: value.replace(/[^0-9]/g, "") } });
  };

  /** Only the classes whose fee was really changed. */
  const changes = rows.filter((row) => {
    const draft = drafts[row.grade];
    if (!draft) return false;
    return Number(draft.monthly) !== row.monthly || Number(draft.term) !== row.term;
  });

  const unpaidCount = (grade: number) =>
    data.fees.filter((fee) => {
      const student = data.students.find((s) => s.id === fee.studentId);
      return student && gradeOfClass(student.cls) === grade && fee.status !== "Paid";
    }).length;

  function save() {
    if (!changes.length) return;

    // A box left empty is not a fee.
    const empty = changes.find((row) => drafts[row.grade].monthly === "" || drafts[row.grade].term === "");
    if (empty) {
      notify(`Enter both fees for Class ${empty.grade}.`);
      return;
    }

    const changedGrades = new Set(changes.map((row) => row.grade));
    const newTerm = new Map(changes.map((row) => [row.grade, Number(drafts[row.grade].term)]));

    // 1. Save the new fee of each changed class.
    update((d) => {
      const untouched = d.feeStructure.filter((row) => !changedGrades.has(row.grade));
      const saved: FeeStructure[] = changes.map((row) => ({
        id: schoolId * 1000 + row.grade,
        schoolId,
        grade: row.grade,
        monthly: Number(drafts[row.grade].monthly),
        term: Number(drafts[row.grade].term),
      }));

      // 2. Students of those classes who have not paid now owe the new term fee.
      const studentGrade = new Map(d.students.map((s) => [s.id, gradeOfClass(s.cls)]));
      const fees = d.fees.map((fee): Fee => {
        const grade = studentGrade.get(fee.studentId) ?? 0;
        const amount = newTerm.get(grade);
        return amount !== undefined && fee.status !== "Paid" ? { ...fee, amount } : fee;
      });

      return { feeStructure: [...untouched, ...saved], fees };
    });

    const names = changes.map((row) => `Class ${row.grade}`).join(", ");
    log(`Changed the fee of ${names}`);
    notify(`Fees saved for ${names}.`);
    setDrafts({});
  }

  return (
    <Card>
      <CardHead
        title="Fee structure"
        sub="Set the fee of each class. It is the same for every section of that class."
        action={
          <button className="btn-primary" disabled={!changes.length} onClick={save}>
            Save {changes.length ? `${changes.length} change${changes.length === 1 ? "" : "s"}` : "changes"}
          </button>
        }
      />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Class</th>
              <th>Monthly fee (₹)</th>
              <th>Term fee (₹)</th>
              <th>Unpaid accounts</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const changed = changes.some((c) => c.grade === row.grade);
              return (
                <tr key={row.grade} className={changed ? "row-changed" : ""}>
                  <td>
                    <b>Class {row.grade}</b>
                    {!row.isSaved && <small className="inline-note"> default</small>}
                  </td>
                  <td>
                    <input
                      className="fee-input"
                      inputMode="numeric"
                      value={shown(row.grade, "monthly")}
                      onChange={(e) => type(row.grade, "monthly", e.target.value)}
                      aria-label={`Monthly fee for Class ${row.grade}`}
                    />
                  </td>
                  <td>
                    <input
                      className="fee-input"
                      inputMode="numeric"
                      value={shown(row.grade, "term")}
                      onChange={(e) => type(row.grade, "term", e.target.value)}
                      aria-label={`Term fee for Class ${row.grade}`}
                    />
                  </td>
                  <td>
                    {unpaidCount(row.grade)}
                    <small className="inline-note"> pay {money(row.term)}</small>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="fee-help">
        <IndianRupee size={13} /> Saving a new term fee updates every student of that class who has not paid.
        Students who have paid keep the amount they paid.
      </p>
    </Card>
  );
}
