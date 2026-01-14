import type { HealthLevel, QuestionResult } from "./types";

type Props = {
  results: QuestionResult[];
};

function levelColor(level: HealthLevel): string {
  if (level === "healthy") return "#2E7D32";
  if (level === "moderate") return "#F9A825";
  return "#C62828";
}

function levelLabel(level: HealthLevel): string {
  if (level === "healthy") return "Healthy";
  if (level === "moderate") return "Moderate";
  return "Unhealthy";
}

export default function DialogueResultTable({ results }: Props) {
  return (
    <div
      style={{
        marginTop: 8,
        padding: 12,
        borderRadius: 20,
        backgroundColor: "#FFFFFF", // ✅ 改为白色
        boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
        border: "1px solid #E0E0E0", // ✅ 可选：让白色边界更清晰
      }}
    >
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: 14,
          color: "#754024",
          backgroundColor: "#FFFFFF", // ✅ 确保 table 自身也是白的
        }}
      >
        <thead>
          <tr style={{ backgroundColor: "#EAD7EB" }}>
            <th
              style={{
                textAlign: "center",
                padding: "10px 12px",
                borderTopLeftRadius: 14,
                width: "80px",
              }}
            >
              Question
            </th>
            <th
              style={{
                textAlign: "center",
                padding: "10px 12px",
                width: "600px",
              }}
            >
              Topic
            </th>
            <th
              style={{
                textAlign: "center",
                padding: "10px 12px",
                borderTopRightRadius: 14,
              }}
            >
              Result
            </th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr
              key={r.questionNumber}
              style={{
                backgroundColor: "#FFFFFF", // ✅ 所有行都白色
                borderBottom: "1px solid #E6D5C4",
              }}
            >
              <td style={{ padding: "8px 12px", textAlign: "center" }}>Q{r.questionNumber}</td>
              <td style={{ padding: "8px 12px", textAlign: "center" }}>{r.topic}</td>
              <td
                style={{
                  padding: "8px 12px",
                  textAlign: "center",
                  color: levelColor(r.level),
                  fontWeight: 700,
                }}
              >
                {levelLabel(r.level)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
