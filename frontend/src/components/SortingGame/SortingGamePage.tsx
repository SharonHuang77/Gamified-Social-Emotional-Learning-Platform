// src/components/sorting/SortingGamePage.tsx
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import GameFrame from "../GameFrame";
import SortingGame from "./SortingGame";

// import TeacherResultPopup from './TeacherResultPopup'; // ✅ teacher popup
import type { SortingAttemptSnapshot } from "./types";

const UNIT_ID_PUBLIC_VS_PRIVATE = 2;

type SessionUser = {
  userID: string;
  firstName: string;
  lastName: string;
  role: "student" | "teacher";
  teacherID: string | null;
  studentID: string | null;
  grade: string | null;
  school: string | null;
  starsNumber: number | null;
};


export default function SortingGamePage() {
  const location = useLocation();
  // Read postClass from route state, default to false if not provided
  const postClass = location.state?.postClass ?? false;

  const [user, setUser] = useState<SessionUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // const [teacherSnapshot, setTeacherSnapshot] = useState<SortingAttemptSnapshot | null>(null);
  // const [showPopup, setShowPopup] = useState(false);


  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

  // 1) Load the current logged-in user from backend session
  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/user_info`, {
          credentials: "include", // important if session uses cookies
        });

        if (!res.ok) {
          console.error("Failed to fetch /auth/user_info", await res.text());
          setLoadingUser(false);
          return;
        }

        const body = await res.json();
        setUser(body.user);
      } catch (err) {
        console.error("Error fetching /auth/user_info", err);
      } finally {
        setLoadingUser(false);
      }
    };

    loadUser();
  }, []);

  // 2) Handle first attempt and POST to backend
  const handleFirstAttempt = async (snap: SortingAttemptSnapshot) => {
    if (!user || !user.studentID) {
      console.warn("No studentID in session; ignoring attempt.");
      return;
    }

    const studentName = `${user.firstName} ${user.lastName}`.trim();

    const enriched: SortingAttemptSnapshot = {
      ...snap,
      studentId: user.studentID,
      studentName,
    };


    try {
      const res = await fetch(`${API_BASE_URL}/games/sorting`, {
        method: "POST",                               // 🔴 IMPORTANT
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          unitId: UNIT_ID_PUBLIC_VS_PRIVATE,
          postClass: postClass,
          snapshot: enriched,
        }),
      });

      const body = await res.json();
      if (!res.ok) {
        console.error("Failed to save attempt:", body);
      } else {
        console.log("Saved attempt to Supabase:", body);
      }
    } catch (err) {
      console.error("Failed to save sorting attempt:", err);
    }
  };

  if (loadingUser) return <div className="mt-6 text-center">Loading...</div>;

  if (!user) {
    return (
      <div className="mt-6 text-center text-red-700">
        Not logged in. Please sign in to play.
      </div>
    );
  }

  if (!user.studentID) {
    return (
      <div className="mt-6 text-center text-red-700">
        This account is not a student. Please log in as a student to play this game.
      </div>
    );
  }

  const studentName = `${user.firstName} ${user.lastName}`.trim();

  // const handleViewTeacherResult = async () => {
  //   if (!user || !user.studentID) return;

  //   try {
  //     const params = new URLSearchParams({
  //       unitId: String(UNIT_ID_PUBLIC_VS_PRIVATE),
  //       postClass: String(postClass),
  //       latestOnly: "true",
  //     });

  //     const res = await fetch(
  //       `${API_BASE_URL}/games/sorting/${user.studentID}?${params.toString()}`,
  //       { credentials: "include" }
  //     );

  //     const body = await res.json();
  //     console.log("GET /games/sorting ->", res.status, body);

  //     // backend returns [] if no attempts
  //     if (!body || Array.isArray(body)) {
  //       alert("No saved result yet for this student.");
  //       setTeacherSnapshot(null);
  //       setShowPopup(false);
  //       return;
  //     }

  //     // body is a row from sorting_game_attempts, with snapshot inside
  //     setTeacherSnapshot(body.snapshot);
  //     setShowPopup(true);
  //   } catch (err) {
  //     console.error("Error loading teacher result:", err);
  //   }
  // };



  return (
    <div className="w-full px-4 py-6 flex flex-col items-center">
      <GameFrame>
        <SortingGame
          studentId={user.studentID}
          studentName={studentName}
          onFirstAttempt={handleFirstAttempt}
          onLeave={() => (window.location.href = "/studenthomepage")}
        />
      </GameFrame>

      {/* Button to view what the TEACHER sees (DB snapshot) */}
      {/* <button
        onClick={handleViewTeacherResult}
        className="mt-6 rounded-2xl px-6 py-3 shadow font-chelsea text-[#754024]"
        style={{ background: "#F3D34A" }}
      >
        View Teacher Result
      </button>

      <TeacherResultPopup
        open={showPopup}
        onClose={() => setShowPopup(false)}
        data={teacherSnapshot}
      /> */}
    </div>
  );
}



// import GameFrame from "../GameFrame";
// import SortingGame from "./SortingGame";

// export default function SortingGamePage() {
//   return (
//     <div className="w-full px-4 py-6">
//       <GameFrame>
//         <SortingGame />
//       </GameFrame>
//     </div>
//   );
// }