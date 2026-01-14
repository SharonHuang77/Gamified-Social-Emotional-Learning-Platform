import React, { useState } from "react";
import TenBlockProgressBar from "./ProgressBar";
import DialogueStudentResultPopup from "./DialogueGame/DialogueStudentResultPopup";
import TeacherResultPopup from "./SortingGame/TeacherResultPopup";
import MappingResultPopup from "./MappingGame/MappingResultPopup";
import type { QuestionResult } from "./DialogueGame/types";
import type { SortingAttemptSnapshot } from "./SortingGame/types";
import type { MapData } from "../../types/types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export type ProgressSummaryProps = {
  stars: number;
  badgesCount: number;
  unitsCompleted: number; // 0..10
  units?: any[]; // 从后端获取的真实 units 数据
  currentUser?: { userID: string; firstName: string } | null;
  className?: string;
  style?: React.CSSProperties;
  /** 开启时组件自己固定为 1200x700，用于单独展示 */
  fixedSize?: boolean;
};

/** 固定资源路径：确保这些文件在 public/UnitIcons/ 下 */
const ASSETS = {
  star: "/assets/star.png",
  badge: "/assets/badge.png",
  units: [
    { icon: "/UnitIcons/UnitIcon01.png", title: "Unit 1 - Map Your World" },
    { icon: "/UnitIcons/UnitIcon02.png", title: "Unit 2 - Public vs Private" },
    { icon: "/UnitIcons/UnitIcon03.png", title: "Unit 3 - Body Safety" },
    { icon: "/UnitIcons/UnitIcon04.png", title: "Unit 4 - Digital Citizenship" },
    { icon: "/UnitIcons/UnitIcon05.png", title: "Unit 5 - Online Safety" },
    { icon: "/UnitIcons/UnitIcon06.png", title: "Unit 6 - Relationships" },
    { icon: "/UnitIcons/UnitIcon07.png", title: "Unit 7 - Community Engagement" },
    { icon: "/UnitIcons/UnitIcon08.png", title: "Unit 8 - Media Literacy" },
    { icon: "/UnitIcons/UnitIcon09.png", title: "Unit 9 - Critical Thinking" },
    { icon: "/UnitIcons/UnitIcon10.png", title: "Unit 10 - Conclusion" },
  ],
};

const palette = {
  cream: "#FFF8E7",
  divider: "#DCB0D8",
  headline: "#93B0AD",
  label: "#333333",
  title: "#754024",
  statGold: "#F4B942",
  statOrange: "#F5A220",
  textBrown: "#734D26",
};

const TOKENS = {
  radius: 40,
  pad: 24,
  titleSize: 40,
  statNumSize: 40,
  statLabelSize: 22,
  headerTextSize: 18,
  rowTextSize: 16,
  iconSize: 80,
  unitIconSize: 40,
  blockBasePx: 40,
  blockBaseGap: 8,
  blockTargetPx: 22,
};

export default function ProgressSummaryWidget({
  stars,
  badgesCount,
  unitsCompleted,
  units = [], // 从后端获取的真实数据
  currentUser,
  className = "",
  style,
  fixedSize = false,
}: ProgressSummaryProps) {
  const S = TOKENS;
  const [showResultPopup, setShowResultPopup] = useState(false);
  const [selectedUnitIndex, setSelectedUnitIndex] = useState<number | null>(null);
  
  // 从数据库获取的 Dialogue Game 结果
  const [dialogueResults, setDialogueResults] = useState<QuestionResult[]>([]);
  const [studentFirstName, setStudentFirstName] = useState<string>("");
  const [studentLastName, setStudentLastName] = useState<string>("");
  
  // 从数据库获取的 Sorting Game 结果
  const [sortingResult, setSortingResult] = useState<SortingAttemptSnapshot | null>(null);
  
  // 从数据库获取的 Mapping Game 结果
  const [mappingResult, setMappingResult] = useState<MapData | null>(null);

  // 当点击 dialogue game 按钮时，从 Backend API 加载结果
  const loadDialogueResults = async (unitId: number, postClass: boolean) => {
    try {
      const studentId = currentUser?.userID || "student001";
      
      console.log("🔍 Loading dialogue results:", { unitId, postClass, studentId });
      
      // 调用 Backend API，包含 unitId 参数
      const response = await fetch(
        `${API_BASE_URL}/games/dialogue/${studentId}?role=student&unitId=${unitId}`,
        {
          method: "GET",
          credentials: "include", // 重要：带上 session cookie
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        console.error('Failed to fetch dialogue results:', response.status);
        setDialogueResults([]);
        return;
      }

      const data = await response.json();
      console.log('📥 Received dialogue data:', data);

      // Backend 返回的格式: { success: true, data: { attempts: [...], studentFirstName, studentLastName } }
      if (data.success && data.data) {
        // 保存学生姓名
        console.log('👤 Student name from backend:', {
          firstName: data.data.studentFirstName,
          lastName: data.data.studentLastName
        });
        
        if (data.data.studentFirstName) {
          setStudentFirstName(data.data.studentFirstName);
        }
        if (data.data.studentLastName !== undefined) {
          setStudentLastName(data.data.studentLastName);
        }
        
        if (data.data.attempts && data.data.attempts.length > 0) {
          // 过滤出对应 unitId 和 pre-class 或 after-class 的记录
          const filteredAttempts = data.data.attempts.filter(
            (attempt: any) => attempt.unitid === unitId && attempt.post_class === postClass
          );
        
          if (filteredAttempts.length > 0) {
            const latestAttempt = filteredAttempts[0]; // 取最新的
            console.log('📋 Latest attempt:', latestAttempt);
            
            // 后端在 student role 时已经将 snapshot 处理成 results 数组
            const snapshot = latestAttempt.snapshot || [];
            
            // 转换成 QuestionResult 格式
            const results: QuestionResult[] = snapshot.map((item: any) => ({
              questionNumber: item.questionNumber,
              topic: item.topic,
              choiceId: item.choiceId,
              level: 'healthy' as const, // 占位值，学生不显示 level
            }));

            console.log('✅ Loaded results:', results);
            setDialogueResults(results);
          } else {
            console.log('No results found for this session type');
            setDialogueResults([]);
          }
        } else {
          console.log('No attempts found in database');
          setDialogueResults([]);
        }
      } else {
        console.log('No data from backend');
        setDialogueResults([]);
      }
    } catch (error) {
      console.error('Error loading dialogue results:', error);
      setDialogueResults([]);
    }
  };

  // 当点击 sorting game 按钮时，从 Backend API 加载结果
  const loadSortingResults = async (unitId: number, postClass: boolean) => {
    try {
      const studentId = currentUser?.userID || "student001";
      
      console.log("🎯 Loading sorting results:", { unitId, postClass, studentId });
      
      // 调用 Backend API
      const response = await fetch(
        `${API_BASE_URL}/games/sorting/${studentId}?unitId=${unitId}&postClass=${postClass}&latestOnly=true`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        console.error('Failed to fetch sorting results:', response.status);
        setSortingResult(null);
        return;
      }

      const data = await response.json();
      console.log('📥 Received sorting data:', data);

      // Backend 返回单个 attempt 对象（因为 latestOnly=true）
      if (data && data.snapshot) {
        console.log('✅ Loaded sorting result:', data.snapshot);
        setSortingResult(data.snapshot);
      } else {
        console.log('No sorting result found');
        setSortingResult(null);
      }
    } catch (error) {
      console.error('Error loading sorting results:', error);
      setSortingResult(null);
    }
  };

  // 当点击 mapping game 按钮时，从 Backend API 加载结果
  const loadMappingResults = async (unitId: number, postClass: boolean) => {
    try {
      const studentId = currentUser?.userID || "student001";
      
      console.log("🗺️ Loading mapping results:", { unitId, postClass, studentId });
      
      // 调用 Backend API
      const response = await fetch(
        `${API_BASE_URL}/games/mapping/${studentId}?unitId=${unitId}&postClass=${postClass}&latestOnly=true`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        console.error('Failed to fetch mapping results:', response.status);
        setMappingResult(null);
        return;
      }

      const data = await response.json();
      console.log('📥 Received mapping data:', data);

      // Backend 返回单个 attempt 对象（因为 latestOnly=true）
      if (data && data.snapshot) {
        // 转换 MappingAttemptSnapshot 为 MapData 格式
        const snapshot = data.snapshot;
        const mapData: MapData = {
          studentName: snapshot.studentName || currentUser?.firstName || 'Student',
          studentId: snapshot.studentId || studentId,
          timestamp: snapshot.submittedAt || data.created_at,
          placements: snapshot.placements || []
        };
        console.log('✅ Loaded mapping result:', mapData);
        setMappingResult(mapData);
      } else {
        console.log('No mapping result found');
        setMappingResult(null);
      }
    } catch (error) {
      console.error('Error loading mapping results:', error);
      setMappingResult(null);
    }
  };

  // ✅ 根据 fixedSize 决定外层尺寸：
  // fixedSize=true 时自带 1200x700；
  // false 时占满父容器（给 StudentProfile 用）
  const outerSizeStyle = fixedSize
    ? { width: "100%", height: "100%" }
    : { width: "100%", height: "100%"};

  const baseWidth = 10 * S.blockBasePx + 9 * S.blockBaseGap;
  const baseHeight = S.blockBasePx;
  const scale = S.blockTargetPx / S.blockBasePx;

  // 🔥 使用从后端获取的真实 units 数据，或者 fallback 到默认数据
  const rows = units.length > 0 ? units.map((unit: any, idx: number) => {
    console.log(`📦 Processing unit ${idx + 1}:`, unit);
    
    // 确定该 unit 主要是什么游戏类型
    let gameType: string | undefined = undefined;
    
    // 检查 dialogue game（注意：后端返回的是 preClass 和 afterClass，不是 preclass 和 afterclass）
    if (unit.games?.dialogue?.preClass === "COMPLETED" || unit.games?.dialogue?.afterClass === "COMPLETED") {
      gameType = "dialogue";
    } else if (unit.games?.sorting?.preClass === "COMPLETED" || unit.games?.sorting?.afterClass === "COMPLETED") {
      gameType = "sorting";
    } else if (unit.games?.mapping?.preClass === "COMPLETED" || unit.games?.mapping?.afterClass === "COMPLETED") {
      gameType = "mapping";
    }
    
    console.log(`  → gameType: ${gameType}, preStatus: ${unit.preClassStatus}, games:`, unit.games);

    return {
      unitId: unit.unitid,
      icon: ASSETS.units[idx]?.icon || "/UnitIcons/UnitIcon01.png",
      title: unit.title || ASSETS.units[idx]?.title || `Unit ${idx + 1}`,
      preStatus: unit.preClassStatus || "NOT STARTED",
      postStatus: unit.afterClassStatus || "NOT STARTED",
      lastPlayed: unit.lastPlayed ? new Date(unit.lastPlayed).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      }) : "-",
      gameType,
    };
  }) : ASSETS.units.map((asset, idx) => ({
    unitId: idx + 1,
    icon: asset.icon,
    title: asset.title,
    preStatus: "NOT STARTED",
    postStatus: "NOT STARTED",
    lastPlayed: "-",
    gameType: undefined,
  }));

  const content = (
    <section
      className={`font-chelsea ${className}`}
      style={{
        ...outerSizeStyle,
        boxSizing: "border-box",
        borderRadius: S.radius,
        background: palette.cream,
        padding: S.pad,
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      {/* 标题 */}
      <h2
        className="tracking-tight text-center"
        style={{
          color: palette.headline,
          fontSize: S.titleSize,
          lineHeight: 1.1,
          margin: 0,
          marginBottom: 12,
        }}
      >
        Progress summary
      </h2>

      {/* 顶部统计 */}
      <div
        className="grid grid-cols-12 items-center"
        style={{ gap: 16, marginTop: 8, marginBottom: 16 }}
      >
        {/* Stars */}
        <div className="col-span-4 flex items-center gap-4">
          <img
            src={ASSETS.star}
            alt="Stars"
            style={{ width: S.iconSize, height: S.iconSize }}
          />
          <div>
            <div
              style={{
                color: palette.statGold,
                fontSize: S.statNumSize,
                lineHeight: 1.1,
              }}
            >
              {stars}
            </div>
            <div
              style={{
                color: palette.textBrown,
                fontSize: S.statLabelSize,
                lineHeight: 1.1,
              }}
            >
              Stars
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="col-span-4 flex items-center gap-4">
          <img
            src={ASSETS.badge}
            alt="Badges"
            style={{ width: S.iconSize, height: S.iconSize }}
          />
          <div>
            <div
              style={{
                color: palette.statOrange,
                fontSize: S.statNumSize,
                lineHeight: 1.1,
              }}
            >
                {badgesCount}
            </div>
            <div
              style={{
                color: palette.textBrown,
                fontSize: S.statLabelSize,
                lineHeight: 1.1,
              }}
            >
              Badges
            </div>
          </div>
        </div>

        {/* Units Completed */}
        <div className="col-span-4 flex flex-col items-start gap-2">
          <div
            style={{
              color: palette.title,
              fontSize: S.statLabelSize,
              lineHeight: 1.1,
            }}
          >
            Units Completed
          </div>
          <div
            style={{
              width: baseWidth * scale,
              height: baseHeight * scale,
              transform: `scale(${scale})`,
              transformOrigin: "left top",
            }}
          >
            <TenBlockProgressBar
              progress={Math.max(0, Math.min(1, unitsCompleted / 10))}
              label="" // 不显示 (60%)，只画格子
            />
          </div>
        </div>
      </div>

      {/* Divider */}
      <div
        style={{
          height: 4,
          borderRadius: 999,
          background: palette.divider,
          margin: "0 4px 12px",
        }}
      />

      {/* 表头 */}
      <div
        className="grid grid-cols-12 px-2"
        style={{
          color: palette.label,
          fontSize: S.headerTextSize,
          marginBottom: 8,
        }}
      >
        <div className="col-span-6">Unit</div>
        <div className="col-span-2 text-center">Pre-class Status</div>
        <div className="col-span-2 text-center">After-class Status</div>
        <div className="col-span-2 text-right">Last Played</div>
      </div>

      {/* 行列表：可滚动区域 */}
      <div
        className="flex flex-col gap-4"
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          paddingRight: 4,
        }}
      >
        {rows.map((r, idx) => (
          <div
            key={idx}
            className="grid grid-cols-12 items-center rounded-2xl px-2"
            style={{ minHeight: S.unitIconSize + 8 }}
          >
            <div className="col-span-6 flex items-center gap-3">
              <img
                src={r.icon}
                alt="unit icon"
                style={{
                  width: S.unitIconSize,
                  height: S.unitIconSize,
                }}
              />
              <div
                className="text-black"
                style={{ fontSize: S.rowTextSize }}
              >
                {r.title}
              </div>
            </div>

            {/* Pre-class Status Button */}
            <div className="col-span-2 text-center">
              <button
                onClick={async () => {
                  console.log("🖱️ Clicked pre-class button:", { 
                    preStatus: r.preStatus, 
                    gameType: r.gameType,
                    unitId: r.unitId,
                    rowIndex: rows.indexOf(r)
                  });
                  
                  if (r.preStatus === "COMPLETED" && r.gameType) {
                    setSelectedUnitIndex(rows.indexOf(r));
                    if (r.gameType === "dialogue") {
                      await loadDialogueResults(r.unitId, false); // false = pre-class
                    } else if (r.gameType === "sorting") {
                      await loadSortingResults(r.unitId, false); // false = pre-class
                    } else if (r.gameType === "mapping") {
                      await loadMappingResults(r.unitId, false); // false = pre-class
                    }
                    setShowResultPopup(true);
                  } else {
                    console.log("❌ Conditions not met:", {
                      isCompleted: r.preStatus === "COMPLETED",
                      hasGameType: !!r.gameType
                    });
                  }
                }}
                disabled={r.preStatus !== "COMPLETED"}
                style={{
                  background: r.preStatus === "COMPLETED" ? "#6c9747" : "#e4f1c8",
                  color: r.preStatus === "COMPLETED" ? "#ffffff" : "#5e7c41",
                  fontSize: 18,
                  borderRadius: 20,
                  padding: "10px 0",
                  border: "none",
                  width: 150,
                  cursor: r.preStatus === "COMPLETED" ? "pointer" : "not-allowed",
                  fontFamily: "Chelsea Market, system-ui, sans-serif",
                  fontWeight: 600,
                }}
              >
                {r.preStatus === "COMPLETED" ? "COMPLETED" : "NOT STARTED"}
              </button>
            </div>

            {/* After-class Status Button */}
            <div className="col-span-2 text-center">
              <button
                onClick={async () => {
                  console.log("🖱️ Clicked after-class button:", { 
                    postStatus: r.postStatus, 
                    gameType: r.gameType,
                    unitId: r.unitId,
                    rowIndex: rows.indexOf(r)
                  });
                  
                  if (r.postStatus === "COMPLETED" && r.gameType) {
                    setSelectedUnitIndex(rows.indexOf(r));
                    if (r.gameType === "dialogue") {
                      await loadDialogueResults(r.unitId, true); // true = after-class
                    } else if (r.gameType === "sorting") {
                      await loadSortingResults(r.unitId, true); // true = after-class
                    } else if (r.gameType === "mapping") {
                      await loadMappingResults(r.unitId, true); // true = after-class
                    }
                    setShowResultPopup(true);
                  } else {
                    console.log("❌ Conditions not met:", {
                      isCompleted: r.postStatus === "COMPLETED",
                      hasGameType: !!r.gameType
                    });
                  }
                }}
                disabled={r.postStatus !== "COMPLETED"}
                style={{
                  background: r.postStatus === "COMPLETED" ? "#6c9747" : "#e4f1c8",
                  color: r.postStatus === "COMPLETED" ? "#ffffff" : "#5e7c41",
                  fontSize: 18,
                  borderRadius: 20,
                  padding: "10px 0",
                  border: "none",
                  width: 150,
                  cursor: r.postStatus === "COMPLETED" ? "pointer" : "not-allowed",
                  fontFamily: "Chelsea Market, system-ui, sans-serif",
                  fontWeight: 600,
                }}
              >
                {r.postStatus === "COMPLETED" ? "COMPLETED" : "NOT STARTED"}
              </button>
            </div>

            {/* Last Played */}
            <div
              className="col-span-2 text-right text-black"
              style={{ fontSize: S.rowTextSize }}
            >
              {r.lastPlayed}
            </div>
          </div>
        ))}
      </div>

      {/* Result Popup Modal - Dialogue Game 使用学生专用弹窗 */}
      {showResultPopup && selectedUnitIndex !== null && rows[selectedUnitIndex]?.gameType === "dialogue" && (
        <DialogueStudentResultPopup
          open={showResultPopup}
          onClose={() => setShowResultPopup(false)}
          results={dialogueResults}
          studentFirstName={studentFirstName || currentUser?.firstName || "N/A"}
          studentLastName={studentLastName || "Doe"}
          studentId={currentUser?.userID || "N/A"}
        />
      )}

      {/* Result Popup Modal - Sorting Game 使用 Sharon 的 TeacherResultPopup */}
      {showResultPopup && selectedUnitIndex !== null && rows[selectedUnitIndex]?.gameType === "sorting" && (
        <TeacherResultPopup
          open={showResultPopup}
          onClose={() => setShowResultPopup(false)}
          data={sortingResult}
        />
      )}

      {/* Result Popup Modal - Mapping Game 使用 Lucas 的 MappingResultPopup */}
      {showResultPopup && selectedUnitIndex !== null && rows[selectedUnitIndex]?.gameType === "mapping" && mappingResult && (
        <MappingResultPopup
          mapData={mappingResult}
          onClose={() => setShowResultPopup(false)}
        />
      )}

      {/* Result Popup Modal - 其他游戏的通用弹窗 */}
      {showResultPopup && selectedUnitIndex !== null && 
       rows[selectedUnitIndex]?.gameType !== "dialogue" && 
       rows[selectedUnitIndex]?.gameType !== "sorting" && 
       rows[selectedUnitIndex]?.gameType !== "mapping" && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "transparent",
            display: "grid",
            placeItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              width: "min(560px, 92vw)",
              background: "#ffffff",
              borderRadius: 24,
              boxShadow: "0 12px 30px rgba(0,0,0,0.18)",
              padding: "1.25rem",
              border: "1px solid #E6E6E6",
              textAlign: "center",
            }}
          >
            <h2 style={{ color: "#754024", fontSize: 28, margin: "0.25rem 0", fontFamily: "Chelsea Market, system-ui, sans-serif" }}>
              🎉 {rows[selectedUnitIndex]?.title}
            </h2>
            <p style={{ color: "#4A4A4A", fontSize: 18, margin: "0.25rem 0 1rem" }}>
              Game Result Preview
            </p>
            <div style={{ marginBottom: 16, minHeight: 100, padding: 16, background: "#F5F5F5", borderRadius: 12 }}>
              <p style={{ color: "#666", fontSize: 16 }}>
                {rows[selectedUnitIndex]?.gameType === "mapping" && "Lucas Mapping Game Results"}
                {rows[selectedUnitIndex]?.gameType === "sorting" && "Sharon Sorting Game Results"}
              </p>
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
              <button
                onClick={() => setShowResultPopup(false)}
                style={{
                  background: "#F3D34A",
                  color: "#754024",
                  border: "none",
                  borderRadius: 14,
                  padding: "12px 24px",
                  fontSize: 18,
                  cursor: "pointer",
                  fontFamily: "Chelsea Market, system-ui, sans-serif",
                  fontWeight: 600,
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );

  // If the widget is intended to be shown as the fixed-size standalone
  // (inside GameFrame) we cancel GameFrame's internal padding by
  // using an absolute-positioned wrapper with negative offsets. This
  // lets the widget itself control the exact inner padding.
  if (fixedSize) {
    return (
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
        {content}
      </div>
    );
  }

  return content;
}
