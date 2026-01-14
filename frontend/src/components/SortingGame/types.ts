export type Bucket = "bank" | "private" | "public";

export type Item = {
  id: string;
  label: string;
  img: string;
  correct: Exclude<Bucket, "bank">;
};

export type SortingAttemptSnapshot = {
  attempt: number; // 1 = first attempt
  submittedAt: string; // ISO date
  studentId?: string;
  studentName?: string;
  score: { correct: number; total: number };
  correctItems: Item[];
  incorrect: Array<{ item: Item; placed: Bucket; expected: Bucket }>;
  placement: Record<string, Bucket>;
};
