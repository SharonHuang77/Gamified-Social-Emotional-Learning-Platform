import React from "react";
import GameFrame from "../components/GameFrame";
import BadgesSection from "../components/BadgesSection";

const AwardPage: React.FC = () => {
  return (
    <div className="w-full px-4 py-6">
      <GameFrame background="transparent">
        <BadgesSection />
      </GameFrame>
    </div>
  );
};

export default AwardPage;
