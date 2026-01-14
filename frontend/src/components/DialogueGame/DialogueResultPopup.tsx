import PopupFrame from '../PopupFrame';
import DialogueResultTable from "./DialogueResultTable";
import type { QuestionResult } from "./types";


type Props = {
  open: boolean;
  onClose: () => void;
  results: QuestionResult[];
  studentId?: string;
  studentFirstName?: string;
  studentLastName?: string;
};

export default function DialogueResultPopup({
  open,
  onClose,
  results,
  studentId,
  studentFirstName,
  studentLastName,
}: Props) {
  if (!open || results.length === 0) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{
        backgroundColor: "rgba(0,0,0,0.35)",
        zIndex: 50,
      }}
    >
      <PopupFrame>
        {/* Header */}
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

        {/* Student Info */}
        <div style={{ marginBottom: 8 }}>
          <p
            style={{
              fontSize: 16,
              color: "#754024",
              marginBottom: 4,
            }}
          >
            <strong>Student Name:</strong> {studentFirstName} {studentLastName}
          </p>
          <p
            style={{
              fontSize: 16,
              color: "#754024",
              marginBottom: 12,
            }}
          >
            <strong>Student ID:</strong> {studentId || "N/A"}
          </p>
        </div>

        <DialogueResultTable results={results} />
      </PopupFrame>
    </div>
  );
}
