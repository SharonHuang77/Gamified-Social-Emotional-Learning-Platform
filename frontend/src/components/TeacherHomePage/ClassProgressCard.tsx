import React from "react";
import CardFrame from "./CardFrame";

interface ClassProgressCardProps {
  onClickArrow?: () => void;
}

const ClassProgressCard: React.FC<ClassProgressCardProps> = ({ onClickArrow }) => {
  return (
    <CardFrame title="Class Progress" onArrowClick={onClickArrow}>
      <div className="th-progress-image-wrapper">
        <img
          src="/assets/class_progress_bar.png"
          alt="Class progress"
          className="th-progress-image"
        />
      </div>
    </CardFrame>
  );
};

export default ClassProgressCard;
