import { useLocation } from 'react-router-dom';
import GameFrame from "../components/GameFrame";
import MappingGame from "../components/MappingGame/MappingGame";
import useCurrentUser from "../hooks/useCurrentUser";

// API_BASE_URL not needed in this page after refactor

export default function MappingGamePage() {
  const location = useLocation();
  // Read postClass from route state, default to false if not provided
  const postClass = location.state?.postClass ?? false;

  
  // currentUser + studentInfo handled by reusable hook
  const { studentInfo } = useCurrentUser();

  // For now, using default values. In real app, these would come from URL params or context
  const unitId = 1; // Unit 1: Map Your World

  // (Removed fetchLatestMappingResult helper — not needed after removing preview UI)

  // Pass setLastMapData to MappingGame, to be called when 'my map is ready' is clicked
  return (
    <div className="w-full px-4 py-6">
      {/* Game Frame */}
      <GameFrame>
        <MappingGame 
            studentInfo={studentInfo}
            unitId={unitId}
            postClass={postClass}
          />
      </GameFrame>
    </div>
  );
}