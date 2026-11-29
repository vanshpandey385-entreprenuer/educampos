import type { FeeStructure } from "@/shared/types/domain";

/** The biggest fee the server accepts, in rupees. It stops typing mistakes such as an extra zero. */
const MAX_FEE = 1_000_000;

/**
 * Checks the fee structure the Admin sends.
 * Returns a message when something is wrong, or null when every row is fine.
 */
export function checkFeeStructure(rows: FeeStructure[]): string | null {
  const grades = new Set<number>();

  for (const row of rows) {
    if (!Number.isInteger(row.grade) || row.grade < 1 || row.grade > 12) {
      return "A fee can only be set for Class 1 to Class 12.";
    }
    if (grades.has(row.grade)) return `Class ${row.grade} has more than one fee.`;
    grades.add(row.grade);

    for (const amount of [row.monthly, row.term]) {
      if (!Number.isFinite(amount) || amount < 0 || amount > MAX_FEE) {
        return `The fee for Class ${row.grade} must be between 0 and ${MAX_FEE.toLocaleString("en-IN")}.`;
      }
    }
  }
  return null;
}
