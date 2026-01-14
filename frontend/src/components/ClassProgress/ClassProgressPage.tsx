import GameFrame from "../GameFrame";
import ClassProgress from "./ClassProgress";

export default function ProgressPage() {
  return (
    <div className="w-full px-4 py-6">
      <GameFrame background="rgba(255,255,255,0.3)">
        <ClassProgress />
      </GameFrame>
    </div>
  );
}
