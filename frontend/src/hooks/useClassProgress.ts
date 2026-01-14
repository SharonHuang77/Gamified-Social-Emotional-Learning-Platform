import {useCallback, useEffect, useState} from "react";
import type {MapData} from "../../types/types";
import type {QuestionResult} from "../components/DialogueGame/types";
import type {SortingAttemptSnapshot} from "../components/SortingGame/types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export type Status = "done" | "not";

export interface StudentEntry {
  studentId: string;
  name: string;
  pre: Status;
  post: Status;
}

export interface Student {
  user_id: string;
  first_name: string;
  last_name: string;
  studentid: string;
  name: string;
  firstname?: string;
  lastname?: string;
  users?: {firstname?: string; lastname?: string};
}

export interface Unit {
  unitid: number;
  unitnumber: number;
  unitname: string;
  created_at?: string;
  unit_created_at?: string;
  student_count?: number;
  total_attempts?: number;
  latest_attempt?: string;
}

export default function useClassProgress() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [studentProgress, setStudentProgress] = useState<StudentEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [progressLoading, setProgressLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Game results state
  const [dialogueResults, setDialogueResults] = useState<QuestionResult[]>([]);
  const [studentFirstName, setStudentFirstName] = useState<string>("");
  const [studentLastName, setStudentLastName] = useState<string>("");
  const [sortingResult, setSortingResult] = useState<SortingAttemptSnapshot | null>(null);
  const [mappingResult, setMappingResult] = useState<MapData | null>(null);

  // Fetch units from backend
  const fetchUnits = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/teacher/units`, {credentials: "include"});
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Failed to fetch units");

      const unitsData = json.data.units || [];
      setUnits(unitsData);
      return unitsData;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
      return [];
    }
  }, []);

  // Fetch students from backend
  const fetchStudents = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/teacher/students`, {credentials: "include"});
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Failed to fetch students");

      const studentsData = (json.data.students || []).map((stu: Student) => ({
        studentid: stu.studentid,
        name: stu.users
          ? `${stu.users.firstname || ""} ${stu.users.lastname || ""}`.trim()
          : stu.studentid,
        users: stu.users,
      }));
      setStudents(studentsData);
      return studentsData;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
      return [];
    }
  }, []);

  // Fetch student progress for a specific unit
  const fetchStudentProgress = useCallback(async (unitId: number, currentStudents: Student[]) => {
    if (!unitId || currentStudents.length === 0) return;

    setProgressLoading(true);
    try {
      const progressPromises = currentStudents.map(async (student) => {
        try {
          const res = await fetch(`${API_BASE_URL}/students/${student.studentid}/progress`, {
            credentials: "include",
          });
          const data = await res.json();

          if (data.success && data.data.units) {
            const unitData = data.data.units.find(
              (unit: {
                unitid: number;
                games?: {
                  dialogue?: {preClass?: string; afterClass?: string};
                  sorting?: {preClass?: string; afterClass?: string};
                  mapping?: {preClass?: string; afterClass?: string};
                };
              }) => unit.unitid === unitId
            );

            if (unitData && unitData.games) {
              const games = unitData.games;
              const hasPreComplete =
                games.dialogue?.preClass === "COMPLETED" ||
                games.sorting?.preClass === "COMPLETED" ||
                games.mapping?.preClass === "COMPLETED";
              const hasPostComplete =
                games.dialogue?.afterClass === "COMPLETED" ||
                games.sorting?.afterClass === "COMPLETED" ||
                games.mapping?.afterClass === "COMPLETED";

              return {
                studentId: student.studentid,
                name: student.name,
                pre: hasPreComplete ? "done" : "not",
                post: hasPostComplete ? "done" : "not",
              } as StudentEntry;
            }
          }

          return {
            studentId: student.studentid,
            name: student.name,
            pre: "not" as Status,
            post: "not" as Status,
          };
        } catch {
          return {
            studentId: student.studentid,
            name: student.name,
            pre: "not" as Status,
            post: "not" as Status,
          };
        }
      });

      const progressResults = await Promise.all(progressPromises);
      setStudentProgress(progressResults);
    } catch (e: unknown) {
      console.error("Error fetching student progress:", e);
    } finally {
      setProgressLoading(false);
    }
  }, []);

  // Load dialogue results
  const loadDialogueResults = useCallback(
    async (studentId: string, unitId: number, postClass: boolean) => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/games/dialogue/${studentId}?unitId=${unitId}&postClass=${postClass}&latestOnly=true`,
          {
            method: "GET",
            credentials: "include",
            headers: {"Content-Type": "application/json"},
          }
        );

        if (!response.ok) {
          setDialogueResults([]);
          return;
        }

        const data = await response.json();

        if (data.success && data.data) {
          if (data.data.studentFirstName) setStudentFirstName(data.data.studentFirstName);
          if (data.data.studentLastName) setStudentLastName(data.data.studentLastName);

          const attempt = data.data.attempt;
          if (attempt && attempt.snapshot && attempt.snapshot.results) {
            const snapshot = attempt.snapshot;

            const formattedResults = snapshot.results.map(
              (result: {
                level: string;
                topic: string;
                choiceId: string;
                questionNumber: number;
              }) => ({
                questionNumber: result.questionNumber,
                topic: result.topic,
                level: result.level as "healthy" | "moderate" | "unhealthy",
                choiceId: result.choiceId,
              })
            );

            setDialogueResults(formattedResults);
          } else {
            setDialogueResults([]);
          }
        } else {
          setDialogueResults([]);
        }
      } catch (error) {
        console.error("Error loading dialogue results:", error);
        setDialogueResults([]);
      }
    },
    []
  );

  // Load sorting results
  const loadSortingResults = useCallback(
    async (studentId: string, unitId: number, postClass: boolean) => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/games/sorting/${studentId}?unitId=${unitId}&postClass=${postClass}&latestOnly=true`,
          {
            method: "GET",
            credentials: "include",
            headers: {"Content-Type": "application/json"},
          }
        );

        if (!response.ok) {
          setSortingResult(null);
          return;
        }

        const data = await response.json();

        if (data && data.snapshot) {
          setSortingResult(data.snapshot);
        } else {
          setSortingResult(null);
        }
      } catch (error) {
        console.error("Error loading sorting results:", error);
        setSortingResult(null);
      }
    },
    []
  );

  // Load mapping results
  const loadMappingResults = useCallback(
    async (studentId: string, unitId: number, postClass: boolean) => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/games/mapping/${studentId}?unitId=${unitId}&postClass=${postClass}&latestOnly=true`,
          {
            method: "GET",
            credentials: "include",
            headers: {"Content-Type": "application/json"},
          }
        );

        if (!response.ok) {
          setMappingResult(null);
          return;
        }

        const data = await response.json();

        if (data && data.snapshot) {
          const snapshot = data.snapshot;
          const mapData: MapData = {
            studentName: snapshot.studentName || studentId,
            studentId: snapshot.studentId || studentId,
            timestamp: snapshot.submittedAt || data.created_at,
            placements: snapshot.placements || [],
          };
          setMappingResult(mapData);
        } else {
          setMappingResult(null);
        }
      } catch (error) {
        console.error("Error loading mapping results:", error);
        setMappingResult(null);
      }
    },
    []
  );

  // Initialize data
  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([fetchUnits(), fetchStudents()]);
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [fetchUnits, fetchStudents]);

  return {
    units,
    students,
    studentProgress,
    loading,
    progressLoading,
    error,
    dialogueResults,
    studentFirstName,
    studentLastName,
    sortingResult,
    mappingResult,
    fetchStudentProgress,
    loadDialogueResults,
    loadSortingResults,
    loadMappingResults,
  };
}
