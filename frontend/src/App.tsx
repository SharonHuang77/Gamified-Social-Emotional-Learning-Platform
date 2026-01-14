import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './App.css';
import RedirectIfLoggedIn from './components/Auth/RedirectIfLoggedIn';
import RequireAuth from './components/Auth/RequiredAuth';
import ClassProgressPage from './components/ClassProgress/ClassProgressPage';
import StudentHeader from './components/Header/StudentHeader';
import TeacherHeader from './components/Header/TeacherHeader';
import SignInPage from './components/Signin/SignInPage';
import SortingGamePage from './components/SortingGame/SortingGamePage';
import StudentOverviewPage from './components/StudentOverview/StudentOverviewPage';
import StudentProfilePage from './components/StudentProfile/StudentProfilePage';
import TeacherHomePage from './components/TeacherHomePage/TeacherHomePage';
import AwardPage from './pages/AwardPage';
import DialogueGamePage from './pages/DialogueGamePage';
import HomePage from './pages/HomePage';
import MappingGamePage from './pages/MappingGamePage';
import ProgressSummaryPage from './pages/ProgressSummaryPage';

function App() {
  const [bgColor, setBgColor] = useState("#6C9747");
  const [user, setUser] = useState<{ role?: string; firstName?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

  // load saved color
  useEffect(() => {
    const saved = localStorage.getItem("bgColor");
    if (saved) setBgColor(saved);
  }, []);

  // save on change
  useEffect(() => {
    localStorage.setItem("bgColor", bgColor);
  }, [bgColor]);

  // ⭐ NEW: fetch user info to determine role on refresh
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/user_info`, {
          credentials: "include",
        });

        if (res.status === 401) {
          // Not logged in – this is OK
          setUser(null);
          return;
        }

        if (!res.ok) {
          setUser(null);
          return;
        }
        const data = await res.json();
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [API_BASE_URL]); // Only run once on mount

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-2xl text-[#754024]">Loading...</div>;
  }

  const hideHeader = location.pathname === "/signin";

  // ⭐ Conditionally choose which header to show
    const header =
      user?.role === "student" ? (
        <StudentHeader
          firstName={user.firstName ?? ''}
          onBgColorChange={setBgColor}
          currentBg={bgColor}
        />
      ) : user?.role === "teacher" ? (
        <TeacherHeader
          firstName={user.firstName ?? ''}
          onBgColorChange={setBgColor}
          currentBg={bgColor}
        />
      ) : null; // default: no header

  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: bgColor }}>
      {/* ⭐ Only show if not sign-in and authenticated */}
      {!hideHeader && header && (
        <header className="sticky top-0 left-0 w-full z-50">
          {header}
        </header>
      )}

      <Routes>
         {/* Default root redirect */}
        <Route path="/" element={<Navigate to="/signin" replace />} />

        {/* Public route*/}
        {/* Block access to signin if user is logged in */}
        <Route
          path="/signin"
          element={
            <RedirectIfLoggedIn user={user}>
              <SignInPage />
            </RedirectIfLoggedIn>
          }
        />

        {/* Everything below here requires auth */}
        <Route element={<RequireAuth user={user} />}>
          {/* Student Home routes goes here*/}
          <Route path="/studenthomepage" element={<HomePage />} />
          {/* Game routes goes here */}
          <Route path="/mapping" element={<MappingGamePage />} />
          <Route path="/dialogues" element={<DialogueGamePage />} />
          <Route path="/sorting" element={<SortingGamePage />} />
          {/* Teacher routes goes here */}
          <Route path="/teacherhomepage" element={<TeacherHomePage />} />
          <Route path="/studentoverview" element={<StudentOverviewPage />} />
          <Route path="/classprogress" element={<ClassProgressPage />} />
          {/* Student routes goes here */}
          <Route path="/profile" element={<StudentProfilePage />} />
          <Route path="/student/:studentId" element={<StudentProfilePage />} />
          <Route path="/award" element={<AwardPage />} />
          <Route path="/progress" element={<ProgressSummaryPage />} />
        </Route>
      </Routes>

    </div>
  );
}

export default App;
