import type { Bucket, Item, SortingAttemptSnapshot } from "./types";

export function buildSortingSnapshot(
  items: Item[],
  placement: Record<string, Bucket>,
  meta?: { studentId?: string; studentName?: string; attempt?: number }
): SortingAttemptSnapshot {
  const total = items.length;
  const correctItems: Item[] = [];
  const incorrect: Array<{ item: Item; placed: Bucket; expected: Bucket }> = [];

  for (const it of items) {
    const placed = placement[it.id] ?? "bank";
    if (placed === it.correct) correctItems.push(it);
    else incorrect.push({ item: it, placed, expected: it.correct });
  }

  return {
    attempt: meta?.attempt ?? 1,
    submittedAt: new Date().toISOString(),
    studentId: meta?.studentId,
    studentName: meta?.studentName,
    score: { correct: correctItems.length, total },
    correctItems,
    incorrect,
    placement: { ...placement },
  };
}
