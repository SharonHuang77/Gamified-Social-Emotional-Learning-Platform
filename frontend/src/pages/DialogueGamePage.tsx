// src/components/DialogueGame/DialogueGame.tsx
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import DialogueResultPopup from "../components/DialogueGame/DialogueResultPopup";
import { suzySpec } from "../components/DialogueGame/suzyQuestions";
import { suzyAfterClassSpec } from "../components/DialogueGame/suzyAfterClassQuestions";
import type { QuestionResult } from "../components/DialogueGame/types";
import { useDialogue } from "../components/DialogueGame/useDialogue";
import GameFrame from "../components/GameFrame";
import FinishPopup from "../components/FinishPopup";
import PopupFrame from "../components/PopupFrame";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const sheepImg = "/assets/sheep.png";

type DialogueGameProps = {
  studentId?: string;
  studentName?: string;
  unitId?: number; // Unit 6 for Dialogue Game
  postClass?: boolean; // true = after-class, false = pre-class
  onComplete?: (data: {
    studentId?: string;
    studentName?: string;
    results: QuestionResult[];
  }) => void;
};

export default function DialogueGame({
  studentId: propStudentId,
  studentName: propStudentName,
  unitId = 6,
  postClass: propPostClass,
  onComplete,
}: DialogueGameProps) {
  const location = useLocation();
  // 从路由状态中获取 postClass，如果没有则使用 props 或本地选择
  const routePostClass = (location.state as any)?.postClass;
  const [localPostClass, setLocalPostClass] = useState<boolean | null>(null);
  const showSessionSelector = routePostClass === undefined && propPostClass === undefined && localPostClass === null;
  const postClass = routePostClass ?? propPostClass ?? (localPostClass ?? false);

  // choose the appropriate spec based on whether this is postClass
  const spec = postClass ? suzyAfterClassSpec : suzySpec;
  const { question, index, isComplete, answers, selectOption, reset, goBack } =
    useDialogue(spec);

  const [submitted, setSubmitted] = useState(false);
  const [showDemoPopup, setShowDemoPopup] = useState(false);
  const [hoveredOptionId, setHoveredOptionId] = useState<string | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [showCongrats, setShowCongrats] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // 🆔 获取当前登录用户信息
  const [currentUser, setCurrentUser] = useState<{ 
    userID: string; 
    firstName: string;
    lastName?: string;
    role?: string;
  } | null>(null);

  useEffect(() => {
    // 从后端获取当前用户信息
    const fetchUser = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/user_info`, {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUser();
  }, []);

  // If postClass changes (e.g., navigation with different state), reset dialogue state
  useEffect(() => {
    try {
      reset();
      setSelectedOptionId(null);
      setSubmitted(false);
    } catch (e) {
      // reset may not be available during initial render; ignore
    }
  }, [postClass]);

  // 使用 props 的 studentId 或者当前用户的 userID
  const studentId = propStudentId || currentUser?.userID || "student001";
  const studentName = propStudentName || currentUser?.firstName || "you";

  const total = spec.questions.length;
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const hasSelected = selectedOptionId !== null;

  // 提交结果到后端
  const submitToBackend = async (answersToSubmit?: QuestionResult[]) => {
    // 使用传入的答案数组，或者使用当前的 answers 状态
    const finalAnswers = answersToSubmit || answers;
    
    // 确保有8个答案
    if (finalAnswers.length !== 8) {
      console.warn(`⚠️ Not enough answers: ${finalAnswers.length}/8`);
      return;
    }

    setSubmitting(true);
    try {
      // 🔢 计算 healthCounts
      const healthCounts = {
        healthy: finalAnswers.filter(a => a.level === 'healthy').length,
        moderate: finalAnswers.filter(a => a.level === 'moderate').length,
        unhealthy: finalAnswers.filter(a => a.level === 'unhealthy').length,
      };

      // 🎯 构建完整的 snapshot 数据（包含 studentId, results, healthCounts）
      const snapshot = {
        studentId, // 从 props 获取
        results: finalAnswers.map((ans) => ({
          questionNumber: ans.questionNumber,
          topic: ans.topic,
          choiceId: ans.choiceId,
          level: ans.level, // healthy | moderate | unhealthy
        })),
        healthCounts,
      };

      const payload = {
        unitId,
        postClass,
        snapshot,
      };

      console.log("📤 Submitting dialogue game:", payload);

      const response = await fetch(`${API_BASE_URL}/games/dialogue`, {
        method: "POST",
        credentials: "include", // 重要：带上 session cookie
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("❌ Submit error:", errorData);
        throw new Error(errorData.error || `Failed to submit: ${response.status}`);
      }

      const data = await response.json();
      console.log("✅ Submission successful:", data);
      
      // 调用 onComplete callback（如果提供）
      if (onComplete) {
        onComplete({
          studentId,
          studentName,
          results: answers,
        });
      }
    } catch (error) {
      console.error("❌ Error submitting dialogue game:", error);
      alert("Failed to submit results. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOptionClick = (optionId: string) => {
    // 只记录选择，不调用 selectOption（这样不会自动进下一题）
    setSelectedOptionId(optionId);
  };

  const handleNext = () => {
    // 只有选了选项才会触发下一题
    if (!hasSelected) return;

    // 使用 hook 提交选择并前进
    selectOption(selectedOptionId!);

    // 清除当前的临时选择，以便显示下一题时没有高亮
    setSelectedOptionId(null);
  };

  const handlePlayAgain = () => {
    setShowCongrats(false);
    reset();
    setSelectedOptionId(null);
    setSubmitted(false);
  };

  const handleLeave = () => {
    setShowCongrats(false);
    // 根据用户角色返回对应的 home 页面
    const homePath = currentUser?.role === "teacher" ? "/teacherhomepage" : "/studenthomepage";
    window.location.href = homePath;
  };

  const handleBack = () => {
    if (isFirst) return;
    // 获取上一题的答案
    const prevAnswer = answers.find((a) => a.questionNumber === index);
    if (prevAnswer) {
      setSelectedOptionId(prevAnswer.choiceId);
    }
    goBack();
  };

  return (
    <div className="w-full px-4 py-6 font-chelsea">
      {showSessionSelector && (
        <PopupFrame>
          <div className="flex flex-col items-center p-6">
            <h2 className="text-2xl mb-4">Choose session</h2>
            <div className="flex gap-4">
              <button
                className="px-4 py-2 rounded bg-blue-500 text-white"
                onClick={() => setLocalPostClass(false)}
              >
                Pre-Class
              </button>
              <button
                className="px-4 py-2 rounded bg-green-500 text-white"
                onClick={() => setLocalPostClass(true)}
              >
                After-Class
              </button>
            </div>
          </div>
        </PopupFrame>
      )}
      <GameFrame>
        <div className="w-full h-full bg-white rounded-[32px] shadow-sm flex flex-col">
          {/* 顶部：Suzy + 气泡 */}
          <div className="w-full flex items-start gap-8">
            <img
              src={sheepImg}
              alt="Suzy"
              width={140}
              height={140}
              className="mt-2"
            />
            <div
              className="rounded-2xl px-8 py-4"
              style={{
                background: "#EAD7EB",
                border: "3px solid #D8C6E3",
                width: "100%",
              }}
            >
              <p
                className="text-[#9D8EA1]"
                style={{ fontSize: 26, lineHeight: "36px" }}
              >
                {submitted
                  ? "Nice work! You have finished this check-in."
                  : question.line}
              </p>
            </div>
          </div>

          {/* ================= 未提交状态 ================= */}
          {!submitted && (
            <div className="mt-4 flex flex-col flex-1">
              <div className="flex flex-col items-center">
                {/* 压缩成一行：例如 7/7: Everyone deserves respect and safety. */}
                {question.subtitle && (
                  <p
                    className="text-center"
                    style={{
                      color: "#754024",
                      fontSize: 18,
                      lineHeight: "24px",
                    }}
                  >
                    {index + 1}/{total}: {question.subtitle}
                  </p>
                )}

              </div>

              {/* Spacer to push content to center */}
              <div className="flex-grow"></div>

              {/* 选项列表 */}
              <div className="flex flex-col gap-4 w-full">
                {question.options.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handleOptionClick(opt.id)}
                    onMouseEnter={() => setHoveredOptionId(opt.id)}
                    onMouseLeave={() => setHoveredOptionId(null)}
                    disabled={isComplete}
                    className="text-left rounded-xl px-6 py-4 transition focus:outline-none focus:ring-4"
                    style={{
                      background: selectedOptionId === opt.id 
                        ? "#A5C3E3"
                        : "#FFFFFF",
                      border: "3px solid #B4B9DE",
                      boxShadow: hoveredOptionId === opt.id 
                        ? "0 8px 0 0 #C8D0EC, 0 12px 16px rgba(0, 0, 0, 0.1)"
                        : "0 3px 0 0 #C8D0EC",
                      transform: hoveredOptionId === opt.id 
                        ? "translateY(-5px)"
                        : "translateY(0px)",
                      color: selectedOptionId === opt.id ? "#FFFFFF" : "#7A87B5",
                      fontSize: 20,
                      lineHeight: "28px",
                      cursor: isComplete ? "default" : "pointer",
                      transition: "all 0.2s ease-out",
                    }}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>

              {/* Spacer to push content to center */}
              <div className="flex-grow"></div>

              {/* Next/Back/Submit 导航按钮：在最后一题中间显示 Submit */}
              <div className="flex justify-between w-full mt-8 items-center">
                <button
                  onClick={handleBack}
                  disabled={isFirst}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 16,
                    background: isFirst ? "#E0E0E0" : "#F3E4FF",
                    color: isFirst ? "#999999" : "#754024",
                    border: "2px solid #D8C6E3",
                    fontSize: 18,
                    fontFamily: "Chelsea Market, system-ui, sans-serif",
                    cursor: isFirst ? "not-allowed" : "pointer",
                    transition: "all 0.2s ease-out",
                  }}
                >
                  ← Back
                </button>

                {/* 中间的 Submit：仅在最后一题显示 */}
                {isLast ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                    <button
                      onClick={async () => {
                          if (!hasSelected || submitting) return;
                          
                          setSubmitting(true);
                          
                          // ⚠️ 重要：先手动构建完整的 answers 数组（包括最后一题）
                          const choice = question.options.find((c) => c.id === selectedOptionId);
                          if (!choice) {
                            setSubmitting(false);
                            return;
                          }
                          
                          const lastAnswer = {
                            questionNumber: index + 1,
                            topic: question.topic,
                            level: choice.level as 'healthy' | 'moderate' | 'unhealthy',
                            choiceId: choice.id,
                          };
                          
                          // 构建完整的答案数组（包括最后一题）
                          const completeAnswers = [...answers, lastAnswer];
                          
                          // 使用完整的答案数组提交
                          await submitToBackend(completeAnswers);
                          
                          // 保存最后一题答案到状态（用于显示）
                          selectOption(selectedOptionId!);
                          
                          // 显示完成弹窗
                          setShowCongrats(true);
                          setSubmitting(false);
                        }}
                      disabled={!hasSelected || submitting}
                      className="px-6 py-3 rounded-2xl font-semibold"
                      style={{
                        background: !hasSelected || submitting ? "#E0E0E0" : "#F3D34A",
                        color: !hasSelected || submitting ? "#999999" : "#754024",
                        boxShadow: !hasSelected || submitting ? "none" : "0 3px 0 0 #D1A91F",
                        fontSize: 18,
                        cursor: !hasSelected || submitting ? "not-allowed" : "pointer",
                      }}
                    >
                      {submitting ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                ) : (
                  <div style={{ width: 140 }} />
                )}

                <button
                  onClick={handleNext}
                  disabled={isLast || !hasSelected}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 16,
                    background: isLast || !hasSelected ? "#E0E0E0" : "#F3E4FF",
                    color: isLast || !hasSelected ? "#999999" : "#754024",
                    border: "2px solid #D8C6E3",
                    fontSize: 18,
                    fontFamily: "Chelsea Market, system-ui, sans-serif",
                    cursor: isLast || !hasSelected ? "not-allowed" : "pointer",
                    transition: "all 0.2s ease-out",
                  }}
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          </div>
      </GameFrame>

      {/* Demo 结果表弹窗，仅展示用 */}
      {
        // 构建要显示的结果：如果在最后一题且已经选择了，但还未真正 submit，则临时把当前选择合并到 answers 中用于展示
      }
      {(() => {
        let displayedResults: QuestionResult[] = answers.slice();
        if (isLast && hasSelected) {
          const exists = displayedResults.find((r) => r.questionNumber === index + 1);
          if (!exists) {
            const opt = question.options.find((o) => o.id === selectedOptionId);
            displayedResults = [
              ...displayedResults,
              {
                questionNumber: index + 1,
                topic: question.topic,
                level: (opt ? (opt.level as any) : ("unknown" as any)) as any,
                choiceId: selectedOptionId!,
              },
            ];
          }
        }

        return (
          <DialogueResultPopup
            open={showDemoPopup}
            onClose={() => setShowDemoPopup(false)}
            results={displayedResults}
            studentId={currentUser?.userID || studentId}
            studentFirstName={currentUser?.firstName || "Unknown"}
            studentLastName={currentUser?.lastName || ""}
          />
        );
      })()}

      {/* Congratulation 弹框（完成时） */}
      <FinishPopup
        open={showCongrats}
        onPlayAgain={handlePlayAgain}
        onLeave={handleLeave}
      />
    </div>
  );
}
