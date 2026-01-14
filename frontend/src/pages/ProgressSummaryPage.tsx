// pages/ProgressSummaryPage.tsx
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import GameFrame from "../components/GameFrame";
import ProgressSummaryWidget from "../components/ProgressSummaryWidget";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export default function ProgressSummaryPage() {
  const location = useLocation();
  const [progressData, setProgressData] = useState({
    stars: 0,
    badgesCount: 0,
    unitsCompleted: 0,
    units: [],
  });
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<{ userID: string; firstName: string } | null>(null);

  // 提取 fetchProgress 为独立函数，方便复用
  const fetchProgress = async () => {
    try {
      // 先获取当前用户信息
      const userRes = await fetch(`${API_BASE_URL}/auth/user_info`, {
        credentials: "include",
      });
      
      if (!userRes.ok) {
        console.error("Not logged in");
        setLoading(false);
        return;
      }

      const userData = await userRes.json();
      console.log("👤 Current user:", userData.user);
      console.log("  → firstName:", userData.user.firstName);
      console.log("  → userID:", userData.user.userID);
      setCurrentUser(userData.user);
      const studentId = userData.user.userID;
      
      const response = await fetch(
        `${API_BASE_URL}/students/${studentId}/progress`,
        {
          method: "GET",
          credentials: "include", // 重要：带上 session cookie
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch progress: ${response.status}`);
      }

      const data = await response.json();
      console.log("📊 Progress data:", data);
      
      if (data.success) {
        setProgressData({
          stars: data.data.starsNumber || 0,
          badgesCount: data.data.badgesCount || 0,
          unitsCompleted: data.data.unitsCompleted || 0,
          units: data.data.units || [],
        });
      }
    } catch (error) {
      console.error("Error fetching progress:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();

    // 🔄 监听页面可见性变化，当页面重新可见时刷新数据
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("🔄 Page became visible, refreshing progress data...");
        fetchProgress();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // 清理监听器
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [location.pathname]); // 👈 监听路由变化，每次进入该页面都刷新

  if (loading) {
    return (
      <div className="w-full px-4 py-6">
        <GameFrame background="transparent">
          <div className="flex items-center justify-center h-full">
            <p className="text-xl">Loading progress...</p>
          </div>
        </GameFrame>
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-6">
      <GameFrame background="transparent">
        <ProgressSummaryWidget
          stars={progressData.stars}
          badgesCount={progressData.badgesCount}
          unitsCompleted={progressData.unitsCompleted}
          units={progressData.units}
          currentUser={currentUser}
          fixedSize={true}
        />
      </GameFrame>
    </div>
  );
}
