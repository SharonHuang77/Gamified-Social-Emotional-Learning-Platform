// src/components/DialogueGame/DialogueGame.tsx

import { useState, useEffect } from "react";
import { suzySpec } from "./suzyQuestions";
import { suzyAfterClassSpec } from "./suzyAfterClassQuestions";
import { useDialogue } from "./useDialogue";
import GameFrame from "../GameFrame";
import PopupFrame from "../PopupFrame";

const sheepImg = "/assets/sheep.png";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export default function DialogueGame() {
  const [isPopupVisible, setIsPopupVisible] = useState(true);
  const [sessionType, setSessionType] = useState<"pre-class" | "after-class" | null>(null);

  // choose the active spec based on user selection; default to pre-class
  const selectedSpec = sessionType === "after-class" ? suzyAfterClassSpec : suzySpec;
  const { question, index, selectOption, reset, answers } = useDialogue(selectedSpec);

  // When sessionType changes, reset the dialogue state so the newly selected
  // spec starts from the first question (this fixes showing the old spec's
  // question after switching).
  useEffect(() => {
    if (sessionType) {
      reset();
      setChoiceHistory([]);
      setHasSavedResults(false);
      console.log("Selected spec:", sessionType, "->", selectedSpec.character, "firstQuestionId:", selectedSpec.questions[0]?.id);
    }
  }, [sessionType]);

  const [choiceHistory, setChoiceHistory] = useState<string[]>([]);
  const [hoveredOptionId, setHoveredOptionId] = useState<string | null>(null);
  const [hasSavedResults, setHasSavedResults] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  const isEnd = question.options.length === 1 && question.options[0].id === "start";
  const total = selectedSpec.questions.length;
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const hasSelected = selectedOptionId !== null;

  // 当游戏结束时自动保存结果
  useEffect(() => {
    if (isEnd && choiceHistory.length > 0 && !hasSavedResults) {
      saveGameResults();
    }
  }, [isEnd, choiceHistory, hasSavedResults]);

  const saveGameResults = async () => {
    try {
      // 将 choiceHistory 转换成 Backend 需要的格式
      // Map choices to the currently selected spec so results match the
      // questions that were shown (pre vs after class).
      const results = choiceHistory.map((choiceId, index) => {
        const questionNum = index + 1;
        // Find the question by position (index) in the selected spec
        const question = selectedSpec.questions[index];
        const option = question?.options.find(opt => opt.id === choiceId);

        return {
          questionNumber: questionNum,
          topic: question?.topic || "",
          choiceId: choiceId,
          level: option?.level || "moderate",
        };
      });

      // TODO: 替换成实际的 studentId（从登录状态获取）
      const studentId = "student001";
      
  // Use the session type selected by the user
  const payloadSessionType = sessionType || "pre-class";

      const response = await fetch(`${API_URL}/games/dialogue`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // TODO: 认证完成后添加 Authorization header
          // "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          studentId,
          unitId: 6,
          sessionType: payloadSessionType,
          results,
        }),
      });

      if (response.ok) {
        console.log("✅ Game results saved successfully!");
        setHasSavedResults(true);
      } else {
        const error = await response.json();
        console.error("❌ Failed to save results:", error);
      }
    } catch (error) {
      console.error("❌ Error saving game results:", error);
    }
  };

  // When a user clicks an option, only record the temporary selection.
  // The user must click Next to actually commit the choice (matches pre-class flow).
  const handleChoose = (choiceId: string) => {
    if (choiceId === "start") {
      reset();
      setChoiceHistory([]);
      setHasSavedResults(false); // 重新开始时重置保存状态
      setSelectedOptionId(null);
      return;
    }

    setSelectedOptionId(choiceId);
  };

  const handleNext = () => {
    if (!selectedOptionId) return;

    // commit the selected option to the dialogue hook
    selectOption(selectedOptionId);

    // record history for back navigation and saving
    setChoiceHistory((prev) => [...prev, selectedOptionId!]);

    // clear temporary selection so next question starts unselected
    setSelectedOptionId(null);
  };

  const handleSubmit = async () => {
    if (!hasSelected) return;

    // commit the final selection
    selectOption(selectedOptionId!);
    setChoiceHistory((prev) => [...prev, selectedOptionId!]);

    // build results will happen inside saveGameResults which expects choiceHistory;
    // we call it after a tiny tick to ensure state updates, or pass a combined history.
    const finalHistory = [...choiceHistory, selectedOptionId!];
    // call save directly with finalHistory by temporarily setting choiceHistory,
    // but to avoid race conditions, call saveGameResults-like logic here.

    try {
      // reuse save logic but operate on finalHistory
      const results = finalHistory.map((choiceId, idx) => {
        const q = selectedSpec.questions[idx];
        const option = q?.options.find((o) => o.id === choiceId);
        return {
          questionNumber: idx + 1,
          topic: q?.topic || "",
          choiceId,
          level: option?.level || "moderate",
        };
      });

      const studentId = "student001";
      const payloadSessionType = sessionType || "pre-class";

      const response = await fetch(`${API_URL}/games/dialogue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, unitId: 6, sessionType: payloadSessionType, results }),
      });

      if (response.ok) {
        console.log("✅ Game results saved successfully!");
        setHasSavedResults(true);
      } else {
        const error = await response.json();
        console.error("❌ Failed to save results:", error);
      }
    } catch (err) {
      console.error("❌ Error saving game results:", err);
    }
  };

  const handleBack = () => {
    setChoiceHistory((prev) => {
      if (prev.length === 0) return prev;

      const newHistory = prev.slice(0, -1);

      reset();
      // re-play the committed selections to restore state
      newHistory.forEach((id) => {
        selectOption(id);
      });

      // clear any temporary selection when going back
      setSelectedOptionId(null);

      return newHistory;
    });
  };

  const handleSessionSelection = (type: "pre-class" | "after-class") => {
    setSessionType(type);
    setIsPopupVisible(false);
    console.log("Session Type:", type);
  };

  return (
    <GameFrame>
      {isPopupVisible && (
        <PopupFrame>
          <div className="flex flex-col items-center">
            <h2 className="text-xl mb-4">Choose Session Type</h2>
            <button
              className="mb-2 px-4 py-2 bg-blue-500 text-white rounded"
              onClick={() => handleSessionSelection("pre-class")}
            >
              Pre-Class
            </button>
            <button
              className="px-4 py-2 bg-green-500 text-white rounded"
              onClick={() => handleSessionSelection("after-class")}
            >
              After-Class
            </button>
          </div>
        </PopupFrame>
      )}

      {!isPopupVisible && (
        <div>
          <div className="w-full flex items-start gap-8">
            <img
              src={sheepImg}
              alt="Suzy"
              width={180}
              height={180}
              className="ml-2 mt-2"
            />
            <div
              className="rounded-2xl px-8 py-4"
              style={{
                background: "#EAD7EB",
                border: "3px solid #D8C6E3",
                minWidth: 900,
              }}
            >
              <p
                className="text-[#9D8EA1]"
                style={{ fontSize: 32, lineHeight: "44px" }}
              >
                {question.line}
              </p>
            </div>
          </div>

          {question.subtitle && (
            <p
              className="text-center mt-2"
              style={{ color: "#754024", fontSize: 16, lineHeight: "22px" }}
            >
              {question.subtitle}
            </p>
          )}

          <div className="w-full flex flex-col items-center mt-16 relative">
            <h3
              className="text-[#333333] mb-6"
              style={{ fontSize: 28, lineHeight: "36px" }}
            >
              You're going to say...
            </h3>

            <div className="flex flex-col gap-6" style={{ width: 1180 }}>
              {question.options.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleChoose(opt.id)}
                  onMouseEnter={() => setHoveredOptionId(opt.id)}
                  onMouseLeave={() => setHoveredOptionId(null)}
                  className="text-left rounded-xl px-6 py-4 transition focus:outline-none focus:ring-4"
                  style={{
                    background: "#FFFFFF",
                    border: "3px solid #B4B9DE",
                    boxShadow: hoveredOptionId === opt.id 
                      ? "0 8px 0 0 #C8D0EC, 0 12px 16px rgba(0, 0, 0, 0.1)"
                      : "0 3px 0 0 #C8D0EC",
                    transform: hoveredOptionId === opt.id 
                      ? "translateY(-5px)"
                      : "translateY(0px)",
                    color: "#7A87B5",
                    fontSize: 24,
                    lineHeight: "32px",
                    transition: "all 0.2s ease-out",
                  }}
                  aria-label={opt.text}
                >
                  {opt.text}
                </button>
              ))}
            </div>

            <div className="w-full mt-8 flex justify-between items-center" style={{ width: 1180 }}>
              <button
                onClick={handleBack}
                disabled={isFirst}
                style={{
                  padding: "10px 20px",
                  borderRadius: 16,
                  background: isFirst ? "#E0E0E0" : "#F3E4FF",
                  color: isFirst ? "#999999" : "#754024",
                  border: "2px solid #D8C6E3",
                  fontSize: 20,
                  fontFamily: "Chelsea Market, system-ui, sans-serif",
                  boxShadow: "0 2px 0 rgba(0,0,0,0.1)",
                  cursor: isFirst ? "not-allowed" : "pointer",
                }}
              >
                ← Back
              </button>

              {isLast ? (
                <button
                  onClick={handleSubmit}
                  disabled={!hasSelected}
                  className="px-6 py-3 rounded-2xl font-semibold"
                  style={{
                    background: !hasSelected ? "#E0E0E0" : "#F3D34A",
                    color: !hasSelected ? "#999999" : "#754024",
                    boxShadow: !hasSelected ? "none" : "0 3px 0 0 #D1A91F",
                    fontSize: 18,
                    cursor: !hasSelected ? "not-allowed" : "pointer",
                  }}
                >
                  Submit
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  disabled={!hasSelected}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 16,
                    background: !hasSelected ? "#E0E0E0" : "#F3E4FF",
                    color: !hasSelected ? "#999999" : "#754024",
                    border: "2px solid #D8C6E3",
                    fontSize: 20,
                    fontFamily: "Chelsea Market, system-ui, sans-serif",
                    cursor: !hasSelected ? "not-allowed" : "pointer",
                    transition: "all 0.2s ease-out",
                  }}
                >
                  Next →
                </button>
              )}
            </div>

            {isEnd && (
              <p className="mt-4 text-[#754024]" style={{ fontSize: 16 }}>
                Tap “Play again” to try a different path.
              </p>
            )}
          </div>
        </div>
      )}
    </GameFrame>
  );
}
