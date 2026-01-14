
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HomePageFrame from '../components/HomePageFrame';
import UnitComponent from '../components/UnitComponent';
import GameModeSelectionPopup from '../components/GameModeSelectionPopup';

const units = [
  { imgSrc: '/UnitIcons/UnitIcon01.png', label: 'Unit 1', name: 'Map Your World', path: '/mapping' },
  { imgSrc: '/UnitIcons/UnitIcon02.png', label: 'Unit 2', name: 'Public vs Private', path: '/sorting' },
  { imgSrc: '/UnitIcons/UnitIcon03.png', label: 'Unit 3', name: 'Body Safety', path: null },
  { imgSrc: '/UnitIcons/UnitIcon04.png', label: 'Unit 4', name: 'Digital Citizenship', path: null },
  { imgSrc: '/UnitIcons/UnitIcon05.png', label: 'Unit 5', name: 'Online Safety', path: null },
  { imgSrc: '/UnitIcons/UnitIcon06.png', label: 'Unit 6', name: 'Relationships', path: '/dialogues' },
  { imgSrc: '/UnitIcons/UnitIcon07.png', label: 'Unit 7', name: 'Community Engagement', path: null },
  { imgSrc: '/UnitIcons/UnitIcon08.png', label: 'Unit 8', name: 'Media Literacy', path: null },
  { imgSrc: '/UnitIcons/UnitIcon09.png', label: 'Unit 9', name: 'Critical Thinking', path: null },
  { imgSrc: '/UnitIcons/UnitIcon10.png', label: 'Unit 10', name: 'Leadership Skills', path: null },
];

// Array of positions for each unit on the homepage
const unitPositions = [
  { top: '22%', left: '2%' },
  { top: '29%', left: '22%' },
  { top: '12%', left: '48%' },
  { top: '16%', left: '69%' },
  { top: '35%', left: '82%' },
  { top: '64%', left: '8%' },
  { top: '56%', left: '23%' },
  { top: '40%', left: '44%' },
  { top: '69%', left: '48%' },
  { top: '56%', left: '66%' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [selectedUnit, setSelectedUnit] = useState<{
    index: number;
    name: string;
    path: string;
  } | null>(null);

  const handleUnitClick = (index: number) => {
    const unit = units[index];
    if (unit.path) {
      setSelectedUnit({
        index: index + 1,
        name: unit.name,
        path: unit.path,
      });
    }
  };

  const handleSelectPreClass = () => {
    if (selectedUnit) {
      navigate(selectedUnit.path, { state: { postClass: false } });
      setSelectedUnit(null);
    }
  };

  const handleSelectAfterClass = () => {
    if (selectedUnit) {
      navigate(selectedUnit.path, { state: { postClass: true } });
      setSelectedUnit(null);
    }
  };

  return (
    <HomePageFrame>
      <div className="w-full h-full relative">
        {units.map((unit, i) => (
          <div
            key={unit.label}
            className="absolute"
            style={{ top: unitPositions[i].top, left: unitPositions[i].left }}
          >
            <UnitComponent
              imgSrc={unit.imgSrc}
              label={unit.label}
              onClick={unit.path ? () => handleUnitClick(i) : undefined}
            />
          </div>
        ))}
      </div>

      {/* 游戏模式选择弹窗 */}
      {selectedUnit && (
        <GameModeSelectionPopup
          unitNumber={selectedUnit.index}
          unitName={selectedUnit.name}
          onSelectPreClass={handleSelectPreClass}
          onSelectAfterClass={handleSelectAfterClass}
          onClose={() => setSelectedUnit(null)}
        />
      )}
    </HomePageFrame>
  );
}
