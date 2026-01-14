import { suzySpec } from "./suzyQuestions";
import { suzyAfterClassSpec } from "./suzyAfterClassQuestions";
import type { QuestionResult } from "./types";
import PopupFrame from "../PopupFrame";

type Props = {
  open: boolean;
  onClose: () => void;
  results: QuestionResult[];
  studentFirstName?: string;
  studentLastName?: string;
  studentId?: string;
};

export default function DialogueStudentResultPopup({
  open,
  onClose,
  results,
  studentFirstName = "N/A",
  studentLastName = "",
  studentId = "N/A",
}: Props) {
  console.log("🎓 DialogueStudentResultPopup props:", { 
    open, 
    resultsCount: results.length, 
    studentFirstName,
    studentLastName,
    fullName: `${studentFirstName} ${studentLastName}`.trim(),
    studentId 
  });
  
  if (!open || results.length === 0) return null;

  // 根据 choiceId 找到对应的选项文本。尝试在 pre 和 after spec 中查找，保证两种模式都能正确显示。
  const getOptionText = (questionNumber: number, choiceId: string): string => {
    // try pre-class spec first
    let question = suzySpec.questions[questionNumber - 1];
    if (question) {
      const option = question.options.find((opt) => opt.id === choiceId);
      if (option) return option.text;
    }

    // try after-class spec
    try {
      // import dynamically to avoid circular issues
    } catch (e) {
      // noop
    }

  question = suzyAfterClassSpec?.questions?.[questionNumber - 1];
    if (question) {
      const option = question.options.find((opt: any) => opt.id === choiceId);
      if (option) return option.text;
    }

    return "Unknown option";
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{
        backgroundColor: "rgba(0,0,0,0.35)",
        zIndex: 50,
      }}
    >
        <PopupFrame>
        {/* 标题栏 */}
        <div className="flex justify-between items-center mb-4">
          <h2
            style={{
              fontSize: 28,
              color: "#754024",
              fontWeight: 700,
            }}
          >
            Dialogue Check-In Result
          </h2>
          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "transparent",
              fontSize: 32,
              cursor: "pointer",
              color: "#754024",
              lineHeight: 1,
            }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* 学生信息 */}
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 16, color: "#754024", margin: 0 }}>
            <strong>Student Name:</strong> {studentFirstName} {studentLastName}
          </p>
          <p style={{ fontSize: 16, color: "#754024", margin: 0 }}>
            <strong>Student ID:</strong> {studentId}
          </p>
        </div>

        {/* 提示语 */}
        <p
          style={{
            fontSize: 16,
            color: "#754024",
            marginBottom: 16,
          }}
        >
          Each row shows how the student responded to each question.
        </p>

        {/* Student view: show the exact choice text (Your Choice) — not the health label */}
        <div
          style={{
            marginTop: 8,
            padding: 12,
            borderRadius: 20,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
            border: "1px solid #E0E0E0",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 14,
              color: "#754024",
              backgroundColor: "#FFFFFF",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#EAD7EB" }}>
                <th style={{ textAlign: "center", padding: "10px 12px", borderTopLeftRadius: 14, width: "80px" }}>Question</th>
                <th style={{ textAlign: "center", padding: "10px 12px", width: "600px" }}>Topic</th>
                <th style={{ textAlign: "center", padding: "10px 12px", borderTopRightRadius: 14 }}>Your Choice</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.questionNumber} style={{ backgroundColor: "#FFFFFF", borderBottom: "1px solid #E6D5C4" }}>
                  <td style={{ padding: "8px 12px", textAlign: "center" }}>Q{r.questionNumber}</td>
                  <td style={{ padding: "8px 12px", textAlign: "center" }}>{r.topic}</td>
                  <td style={{ padding: "8px 12px", textAlign: "center", color: "#333333", lineHeight: "1.4", whiteSpace: "nowrap" }}>{getOptionText(r.questionNumber, r.choiceId)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PopupFrame>
    </div>
  );
}
