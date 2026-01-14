import React from "react";

interface CardFrameProps {
  title: string;
  children?: React.ReactNode;
  onArrowClick?: () => void; // ✅ 改名更语义化，只触发箭头
}

const CardFrame: React.FC<CardFrameProps> = ({ title, children, onArrowClick }) => {
  return (
    <div className="th-card-frame">
      <h2 className="th-card-title">{title}</h2>

      <div className="th-card-body">{children}</div>

      {/* ✅ 只让箭头可点击 */}
      <div className="th-card-arrow-wrapper">
        <button
          className="th-card-arrow"
          onClick={onArrowClick}
          style={{
            background: "transparent",
            border: "none",
            fontSize: "4rem",
            color: "#734D26",
            cursor: "pointer",
          }}
        >
         ➜
        </button>
      </div>
    </div>
  );
};

export default CardFrame;
