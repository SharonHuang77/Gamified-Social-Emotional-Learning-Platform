import { useState, useEffect } from "react";
import BadgeListPanel from "./BadgeListPanel";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const asset = (name: string) => `/assets/${name}`;

// 将 badge 映射到图标（根据数据库中的 badgenumber）
const badgeIconMap: { [key: number]: string } = {
  1: asset("map_pin.png"),       // Map Explorer
  2: asset("light_bulb.png"),    // Boundaries Pro
  3: asset("handshake.png"),     // Best Buddy
  4: asset("digital_champion.png"), // Digital Champion
  5: asset("communication_expert.png"),         // Communication Expert (使用默认 badge 图标)
  6: asset("safety_first.png"),         // Safety First (使用默认 badge 图标)
};

type Badge = {
  awardid: number;
  badgename: string;
  badgenumber: number;
};

type EarnedBadge = {
  icon: string;
  text: string;
};

export default function BadgesSection() {
  const [earnedBadges, setEarnedBadges] = useState<EarnedBadge[]>([]);
  const [availableBadges, setAvailableBadges] = useState<EarnedBadge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        // 1. 获取当前用户信息
        const userRes = await fetch(`${API_BASE_URL}/auth/user_info`, {
          credentials: "include",
        });

        if (!userRes.ok) {
          console.error("Failed to fetch user info");
          return;
        }

        const userData = await userRes.json();
        const studentId = userData.user?.userID;

        if (!studentId) {
          console.error("No student ID found");
          return;
        }

        // 2. 获取所有可用的 badges（从 awards 表）
        const allBadgesRes = await fetch(`${API_BASE_URL}/badges`, {
          credentials: "include",
        });

        if (!allBadgesRes.ok) {
          console.error("Failed to fetch all badges");
          return;
        }

        const allBadgesData = await allBadgesRes.json();
        const allBadges: Badge[] = allBadgesData.data?.awards || [];

        // 3. 获取学生已获得的 badges
        const earnedRes = await fetch(`${API_BASE_URL}/students/${studentId}/awards`, {
          credentials: "include",
        });

        if (!earnedRes.ok) {
          console.error("Failed to fetch earned badges");
          return;
        }

        const earnedData = await earnedRes.json();
        const earnedAwards = earnedData.data?.earnedAwards || [];

        // 提取已获得的 badge IDs
        const earnedBadgeIds = new Set(
          earnedAwards.map((award: any) => award.awards?.awardid)
        );

        // 4. 分类 earned 和 available
        const earned: EarnedBadge[] = [];
        const available: EarnedBadge[] = [];

        allBadges.forEach((badge) => {
          const badgeItem = {
            icon: badgeIconMap[badge.badgenumber] || asset("badge.png"),
            text: badge.badgename,
          };

          if (earnedBadgeIds.has(badge.awardid)) {
            earned.push(badgeItem);
          } else {
            available.push(badgeItem);
          }
        });

        setEarnedBadges(earned);
        setAvailableBadges(available);
      } catch (error) {
        console.error("Error fetching badges:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBadges();
  }, []);

  if (loading) {
    return (
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <p style={{ color: "#754024", fontSize: 18 }}>Loading badges...</p>
      </div>
    );
  }

  return (
    // cancel GameFrame padding using absolute offsets and control inner padding ourselves
    <div
      style={{
        position: "absolute",
        top: -40,
        left: -40,
        right: -40,
        bottom: -40,
        padding: 40,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          gap: 24,
          alignItems: "stretch",
        }}
      >
        <BadgeListPanel
          title="Badges Earned"
          items={earnedBadges}
          /* allow responsive sizing */
          fixedSize={false}
          style={{ flex: 1, height: "100%" }}
        />

        <BadgeListPanel
          title="Badges Available"
          items={availableBadges}
          fixedSize={false}
          style={{ flex: 1, height: "100%" }}
        />
      </div>
    </div>
  );
}
