import React, { useState, useEffect } from "react";
import { useLocation, useParams } from "react-router-dom";
import BadgeListPanel from "../BadgeListPanel";
import GameFrame from "../GameFrame";
import ProgressSummaryWidget from "../ProgressSummaryWidget";
import StudentInfoCard from "../StudentInfoCard";
import "./StudentProfilePage.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const avatar = "/assets/profile_icon.png";

const badgeIconMap: { [key: number]: string } = {
  1: "/assets/map_pin.png",
  2: "/assets/light_bulb.png",
  3: "/assets/handshake.png",
  4: "/assets/digital_champion.png",
  5: "/assets/badge.png",
  6: "/assets/badge.png",
};

const StudentProfilePage: React.FC = () => {
  const { studentId } = useParams<{ studentId?: string }>();  // ⭐ optional route param
  const location = useLocation();
  const stateStudent = (location.state as any)?.student as
    | { name: string; studentId: string; grade: string; school: string }
    | undefined;

  const [currentUser, setCurrentUser] = useState<{
    userID: string;
    firstName: string;
    lastName?: string;
    grade?: string | null;
    school?: string | null;
  } | null>(null);

  const [progressData, setProgressData] = useState<{
    stars: number;
    badgesCount: number;
    unitsCompleted: number;
    units: any[];
  } | null>(null);

  const [earnedBadges, setEarnedBadges] = useState<
    Array<{ icon: string; text: string }>
  >([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let targetId: string | null = null;

        // 🧭 Case 1: Teacher view (from StudentOverviewPage)
        if (studentId) {
          targetId = studentId;

          // Use info we already passed from the teacher list
          if (stateStudent) {
            // name is a full name string
            setCurrentUser({
              userID: stateStudent.studentId,
              firstName: stateStudent.name, // could split if needed
              grade: stateStudent.grade,
              school: stateStudent.school,
            });
          } else {
            // If you want, you can add a backend endpoint
            // to fetch this student's info here.
            setCurrentUser({
              userID: studentId,
              firstName: "Student",
            });
          }
        } else {
          // 🧭 Case 2: Student viewing their own profile (/profile)
          const userRes = await fetch(`${API_BASE_URL}/auth/user_info`, {
            credentials: "include",
          });

          if (!userRes.ok) {
            setLoading(false);
            return;
          }

          const userData = await userRes.json();
          const user = userData.user;
          setCurrentUser(user);
          targetId = user.userID; // in your schema userID == studentID
        }

        if (!targetId) {
          setLoading(false);
          return;
        }

        // 2. Fetch progress data for this student
        const progressRes = await fetch(
          `${API_BASE_URL}/students/${targetId}/progress`,
          { credentials: "include" }
        );

        if (progressRes.ok) {
          const progressJson = await progressRes.json();
          if (progressJson.success && progressJson.data) {
            setProgressData({
              stars: progressJson.data.starsNumber || 0,
              badgesCount: progressJson.data.badgesCount || 0,
              unitsCompleted: progressJson.data.unitsCompleted || 0,
              units: progressJson.data.units || [],
            });
          }
        }

        // 3. Fetch all badges
        const allBadgesRes = await fetch(`${API_BASE_URL}/badges`, {
          credentials: "include",
        });

        if (allBadgesRes.ok) {
          const allBadgesJson = await allBadgesRes.json();
          const allBadges = allBadgesJson.data?.awards || [];

          // 4. Fetch student's earned badges
          const earnedRes = await fetch(
            `${API_BASE_URL}/students/${targetId}/awards`,
            { credentials: "include" }
          );

          if (earnedRes.ok) {
            const earnedJson = await earnedRes.json();
            const earnedAwards = earnedJson.data?.earnedAwards || [];

            const earnedBadgeIds = new Set(
              earnedAwards.map((award: any) => award.awards?.awardid)
            );

            const earned = allBadges
              .filter((badge: any) => earnedBadgeIds.has(badge.awardid))
              .map((badge: any) => ({
                icon:
                  badgeIconMap[badge.badgenumber] || "/assets/badge.png",
                text: badge.badgename,
              }));

            setEarnedBadges(earned);
          }
        }
      } catch (error) {
        console.error("Error fetching student profile data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [studentId, API_BASE_URL, stateStudent]);

  if (loading) {
    return (
      <div className="w-full px-4 py-6 flex items-center justify-center">
        <p style={{ color: "#754024", fontSize: 18 }}>Loading...</p>
      </div>
    );
  }

  const studentName =
    currentUser?.firstName || "Student Name";

  return (
    <div className="w-full px-4 py-6">
      <GameFrame background="transparent">
        <div className="sp-layout">
          <div className="sp-top-row">
            <StudentInfoCard
              name={studentName}
              studentId={currentUser?.userID || "N/A"}
              grade={currentUser?.grade || "N/A"}
              school={currentUser?.school || "N/A"}
              avatarUrl={avatar}
              fixedSize={false}
              avatarSize={140}
              nameFontSize={48}
            />
            <BadgeListPanel
              title="Badges Earned"
              items={earnedBadges}
              fixedSize={false}
              style={{ padding: "24px 24px 32px" }}
              iconSize={26}
              titleFontSize={38}
              itemFontSize={18}
            />
          </div>

          <div className="sp-progress">
            <ProgressSummaryWidget
              stars={progressData?.stars || 0}
              badgesCount={progressData?.badgesCount || 0}
              unitsCompleted={progressData?.unitsCompleted || 0}
              units={progressData?.units}
              currentUser={currentUser}
              fixedSize={false}
              className="sp-progress-card"
            />
          </div>
        </div>
      </GameFrame>
    </div>
  );
};

export default StudentProfilePage;
