import React from "react";
import CardFrame from "./CardFrame";

interface StudentOverviewCardProps {
  onClickArrow?: () => void;
}

const StudentOverviewCard: React.FC<StudentOverviewCardProps> = ({ onClickArrow }) => {
  return (
    <CardFrame
      title="Student Overview"
      onArrowClick={onClickArrow}
    >
      <div className="th-avatar-wrapper">
        <img
          src="/assets/profile_icon.png"
          alt="Student avatar"
          className="th-avatar-img"
        />
      </div>
    </CardFrame>
  );
};

export default StudentOverviewCard;
