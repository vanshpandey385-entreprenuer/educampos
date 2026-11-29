"use client";

import { GRADES, MONTHLY_FEE, defaultTermFee } from "@/config/school";
import { useAppStore } from "@/store/AppStore";

/** What one class pays. */
export interface ClassFee {
  grade: number;
  monthly: number;
  term: number;
  /** True when the Admin has saved this fee. False means the default is used. */
  isSaved: boolean;
}

/**
 * The fee of every class (grade 1 to 12) in the signed-in school.
 * A grade the Admin has not set yet gets the default fee, so there is always an answer.
 */
export function useFeeStructure() {
  const { data } = useAppStore();

  const rows: ClassFee[] = GRADES.map((grade) => {
    const saved = data.feeStructure.find((row) => row.grade === grade);
    return {
      grade,
      monthly: saved?.monthly ?? MONTHLY_FEE,
      term: saved?.term ?? defaultTermFee(grade),
      isSaved: Boolean(saved),
    };
  });

  /** The fee of one grade. */
  const feeOf = (grade: number): ClassFee => rows.find((row) => row.grade === grade) ?? rows[0];

  return { rows, feeOf };
}
