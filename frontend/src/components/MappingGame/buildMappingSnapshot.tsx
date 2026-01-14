import type { MappingAttemptSnapshot } from "./types";

export function buildMappingSnapshot(
  placements: Array<{
    iconId: string;
    label: string;
    x: number;
    y: number;
  }>,
  meta?: { 
    studentId?: string; 
    studentName?: string; 
    attempt?: number;
    timestamp?: string;
  }
): MappingAttemptSnapshot {
  const placedIcons = placements.length;
  
  // For mapping game, we consider the total as a flexible metric
  // Since students can place icons freely, we use placed count as the main metric
  const total = Math.max(placedIcons, 1); // Avoid division by zero
  
  const mapData = {
    studentName: meta?.studentName || "",
    studentId: meta?.studentId || "",
    timestamp: meta?.timestamp || new Date().toISOString(),
    placements: placements.map(placement => ({
      iconId: placement.iconId,
      label: placement.label,
      x: placement.x,
      y: placement.y,
    })),
  };

  return {
    attempt: meta?.attempt ?? 1,
    submittedAt: new Date().toISOString(),
    studentId: meta?.studentId,
    studentName: meta?.studentName,
    score: { placedIcons, total },
    placements: placements,
    mapData,
  };
}