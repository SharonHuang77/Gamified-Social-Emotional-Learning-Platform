import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import GameFrame from "../GameFrame";
import SearchBar from "../SearchBar";
import StudentInfoCard from "../StudentInfoCard";
import "./StudentOverviewPage.css";

const avatar = "/assets/profile_icon.png";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

type Student = {
  name: string;
  studentId: string;
  grade: string;
  school: string;
};

const StudentOverviewPage: React.FC = () => {
  const [query, setQuery] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE_URL}/teacher/students`, { credentials: "include" });
        const json = await res.json();
        if (!json.success) throw new Error(json.error || "Failed to fetch students");
        // Analyze backend student structure
        type BackendStudent = {
          users?: { firstname?: string; lastname?: string } | null;
          name?: string;
          studentid?: string;
          studentId?: string;
          grade?: string;
          class?: string;
          school?: string;
        };
        const rawStudents = (json?.data?.students && Array.isArray(json.data.students)) ? json.data.students : [];
        const studentsData: Student[] = (rawStudents as BackendStudent[]).map((stu) => ({
          name: stu.users ? `${stu.users.firstname || ""} ${stu.users.lastname || ""}`.trim() : stu.name || stu.studentid || "",
          studentId: stu.studentid || stu.studentId || "",
          grade: stu.grade || stu.class || "-",
          school: stu.school || "-",
        }));
        setStudents(studentsData);
      } catch (e: unknown) {
        if (e instanceof Error) {
          setError(e.message || "Unknown error");
        } else {
          setError("Unknown error");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const filtered = students.filter((s) => {
    const q = query.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.studentId.includes(q) ||
      (s.school || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-full px-4 py-6">
      <GameFrame background="rgba(255,255,255,0.3)">
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            padding: 12,
            borderRadius: 24,
            boxSizing: "border-box",
            background: "#DDE3B5",
            fontFamily: "Chelsea Market, system-ui, sans-serif",
          }}
        >
          {/* Search Bar */}
          <div style={{ marginBottom: 16, width: "100%", display: "flex", justifyContent: "center" }}>
            <SearchBar onSearch={setQuery} placeholder="Search Student" />
          </div>

          {/* Loading/Error/Student Card Area */}
          <div
            style={{
              width: "100%",
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "20px 24px",
              overflowY: "auto",
            }}
          >
            {loading ? (
              <div style={{ gridColumn: "1 / -1", textAlign: "center", color: "#888" }}>Loading...</div>
            ) : error ? (
              <div style={{ gridColumn: "1 / -1", textAlign: "center", color: "red" }}>{error}</div>
            ) : filtered.length === 0 ? (
              <div style={{ gridColumn: "1 / -1", textAlign: "center", color: "#888" }}>No students found.</div>
            ) : (
              filtered.map((stu) => (
                <div
                  key={stu.studentId}
                  onClick={() =>
                    navigate(`/student/${stu.studentId}`, {
                      state: { student: stu }, // ⭐ PASS STUDENT INFO
                    })
                  }
                  style={{ cursor: "pointer" }}
                >
                <StudentInfoCard
                  key={stu.studentId}
                  name={stu.name}
                  studentId={stu.studentId}
                  grade={stu.grade}
                  school={stu.school}
                  avatarUrl={avatar}
                  fixedSize={false}
                  style={{
                    width: "100%",
                    height: 150,
                    background: "#FFF8E7",
                    borderRadius: 20,
                  }}
                />
                </div>
              ))
            )}
          </div>
        </div>
      </GameFrame>
    </div>
  );
};

export default StudentOverviewPage;
