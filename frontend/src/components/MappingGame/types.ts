export type MappingAttemptSnapshot = {
  attempt: number; // 1 = first attempt
  submittedAt: string; // ISO date
  studentId?: string;
  studentName?: string;
  score: {placedIcons: number; total: number};
  placements: Array<{
    iconId: string;
    label: string;
    x: number;
    y: number;
  }>;
  mapData: {
    studentName: string;
    studentId: string;
    timestamp: string;
    placements: Array<{
      iconId: string;
      label: string;
      x: number;
      y: number;
    }>;
  };
};

export type IconPlacement = {
  iconId: string;
  label: string;
  x: number;
  y: number;
};
