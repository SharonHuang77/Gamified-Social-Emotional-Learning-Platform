import { useNavigate } from "react-router-dom";
import GameFrame from "../GameFrame";
import ClassProgressCard from "./ClassProgressCard";
import StudentOverviewCard from "./StudentOverviewCard";
import "./TeacherHomePage.css";

export default function TeacherHomePage() {
  const navigate = useNavigate();

  return (
    <div className="w-full px-4 py-6">
      <GameFrame background="transparent">
        <div className="w-full h-full flex items-center justify-center">
          <div className="th-content">
            <StudentOverviewCard onClickArrow={() => navigate("/studentoverview")} />
            <ClassProgressCard onClickArrow={() => navigate("/classprogress")} />
          </div>
        </div>
      </GameFrame>

    </div>
  );
}


