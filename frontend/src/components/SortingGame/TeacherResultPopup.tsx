import PopupFrame from "../PopupFrame";
import type { SortingAttemptSnapshot } from "./types";

type Props = {
  open: boolean;
  onClose: () => void;
  data: SortingAttemptSnapshot | null;
};

export default function TeacherResultPopup({ open, onClose, data }: Props) {
  if (!open || !data) return null;

  const { studentName, studentId, score, correctItems, incorrect } = data;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{ backgroundColor: "rgba(0,0,0,0.35)", zIndex: 200 }}
    >
      <PopupFrame background="#FFFFFF">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-[28px] font-bold text-[#754024]">
            Sorting Private vs Public – First Attempt Result
          </h2>

          <button
            onClick={onClose}
            className="text-[32px] text-[#754024] hover:text-[#5e341c]"
            style={{
              lineHeight: 1,
              background: "transparent",
              border: "none",
              boxShadow: "none",
              padding: 0,
              appearance: "none",
              WebkitAppearance: "none",
            }}
          >
            ×
          </button>
        </div>

        {/* Student info + Score */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[16px] text-[#754024] mb-1">
              <strong>Student Name:</strong> {studentName || "N/A"}
            </p>
            <p className="text-[16px] text-[#754024]">
              <strong>Student ID:</strong> {studentId || "N/A"}
            </p>
          </div>

          <div
            className="px-4 py-2 rounded-full font-chelsea text-[#1B7F3B]"
            style={{
              background: "#E8FFF1",
              border: "1px solid #C9F1D9",
              fontWeight: 700,
            }}
          >
            Score: {score.correct} / {score.total}
          </div>
        </div>

        {/* Results Table */}
        <div
          className="rounded-[20px] border border-[#E0E0E0] shadow-sm p-4 bg-white"
        >
          <table className="w-full border-collapse text-[#754024] text-[14px]">
            <thead>
              <tr style={{ backgroundColor: "#F3D34A" }}>
                <th className="text-center p-3 rounded-tl-[14px] w-1/2" style={{ fontSize: 20, fontWeight: 700 }}>
                  Correct
                </th>
                <th className="text-center p-3 rounded-tr-[14px] w-1/2" style={{ fontSize: 20, fontWeight: 700 }}>
                  Incorrect
                </th>
              </tr>
            </thead>

            <tbody>
              <tr>
                {/* Correct Column */}
                <td
                  className="align-top p-3 border-r border-[#E6D5C4]"
                  style={{ verticalAlign: "top" }}
                >
                  <div
                    className="flex flex-col items-center justify-start max-h-[350px] overflow-y-auto pr-2"
                  >
                    {correctItems.length === 0 ? (
                      <span className="text-gray-400">—</span>
                    ) : (
                      <ul className="space-y-2 text-center">
                        {correctItems.map((it) => (
                          <li key={it.id}>{it.label}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </td>

                {/* Incorrect Column */}
                <td className="align-top p-3" style={{ verticalAlign: "top" }}>
                  <div
                    className="flex flex-col items-center justify-start max-h-[350px] overflow-y-auto pr-2"
                  >
                    {incorrect.length === 0 ? (
                      <span className="text-gray-400">—</span>
                    ) : (
                      <ul className="space-y-2 text-center">
                        {incorrect.map(({ item }) => (
                          <li key={item.id}>{item.label}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </PopupFrame>
    </div>
  );
}
