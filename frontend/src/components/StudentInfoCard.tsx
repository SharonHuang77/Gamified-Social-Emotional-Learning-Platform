import React from "react";

type StudentInfoCardProps = {
  name: string;
  studentId: string;
  grade: string;
  school: string;
  avatarUrl?: string;
  fixedSize?: boolean;
  className?: string;
  style?: React.CSSProperties;
  avatarSize?: number;
  nameFontSize?: number;
};

export default function StudentInfoCard({
  name,
  studentId,
  grade,
  school,
  avatarUrl,
  fixedSize = false,
  className = "",
  style,
  avatarSize = 96,
  nameFontSize = 24,
}: StudentInfoCardProps) {
  const baseSize = fixedSize
    ? { width: 520, height: 180 }
    : { width: "100%", minHeight: 140 };

  return (
    <section
      className={
        "font-chelsea rounded-[30px] bg-[#FFF8E7] flex items-center gap-6 px-6 py-4 " +
        className
      }
      style={{
        boxSizing: "border-box",
        ...baseSize,
        ...style,
      }}
    >
      {/* Avatar */}
      <div
        className="flex items-center justify-center rounded-[24px] overflow-hidden"
        style={{ width: avatarSize, height: avatarSize, background: "#EADDFF" }}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="avatar"
            className="w-full h-full object-cover"
          />
        ) : (
          <svg viewBox="0 0 64 64" width="64" height="64" fill="#4F378A">
            <circle cx="32" cy="24" r="12" />
            <path d="M8,56c0-10.5,9.4-19,24-19s24,8.5,24,19" />
          </svg>
        )}
      </div>

      {/* Text block */}
      <div
        className="flex flex-col justify-center"
        style={{ flex: 1, textAlign: "center" }}
      >
        {/* Name 居中 */}
        <h3
          style={{
            color: "#754024",
            fontSize: nameFontSize,
            margin: 0,
            textAlign: "center",
          }}
        >
          {name}
        </h3>

        {/* ID + Grade + School 左对齐 */}
        <div
          className="mt-1 flex flex-col items-start"
          style={{ marginLeft: 12, lineHeight: "1.4" }}
        >
          <div className="flex gap-4 text-[18px]" style={{ color: "#754024" }}>
            <span>{studentId}</span>
            <span>{grade}</span>
          </div>
          <div className="text-[18px]" style={{ color: "#754024" }}>
            {school}
          </div>
        </div>
      </div>
    </section>
  );
}