import { useState } from 'react';

import { IoBookOutline, IoFastFoodOutline, IoFilmOutline, IoHomeOutline, IoSchoolOutline, IoStorefrontOutline } from "react-icons/io5";
import { PiPark } from 'react-icons/pi';
import type { HandleDrop, Icon, MappingGameProps, PlacedIcon, RemoveIcon } from '../../../types/types';
import FinishPopup from "../FinishPopup";
import InstructionsPopup from "./InstructionsPopup";
import { buildMappingSnapshot } from "./buildMappingSnapshot";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

// Add an `iconComponent` property to icon objects to directly store the JSX component
const INITIAL_ICON_COUNTS: Record<string, { icon: Icon; count: number }> = {
  home:   { icon: { id: 'home', label: 'Home', iconComponent: <IoHomeOutline size={22}/> }, count: 1 },
  school: { icon: { id: 'school', label: 'School', iconComponent: <IoSchoolOutline size={22}/> }, count: 1 },
  park:   { icon: { id: 'park', label: 'Park', iconComponent: <PiPark size={22}/> }, count: 3 },
  book:   { icon: { id: 'book', label: 'Library', iconComponent: <IoBookOutline size={22}/> }, count: 2 },
  shop:   { icon: { id: 'shop', label: 'Store', iconComponent: <IoStorefrontOutline size={22}/> }, count: 2 },
  film:   { icon: { id: 'film', label: 'Cinema', iconComponent: <IoFilmOutline size={22}/> }, count: 2 },
  food:   { icon: { id: 'food', label: 'Food', iconComponent: <IoFastFoodOutline size={22}/> }, count: 3 },
};

export default function MappingGame({ onMapReady, studentInfo, unitId = 1, postClass = false }: MappingGameProps) {
  // State: placed icons, dragged icon, icon palette counts
  const [placedIcons, setPlacedIcons] = useState<PlacedIcon[]>([]);
  const [iconCounts, setIconCounts] = useState(INITIAL_ICON_COUNTS);
  const [showPopup, setShowPopup] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  // Handle drop event to place icon on map
  const handleDrop: HandleDrop = (e) => {
    e.preventDefault();
    const iconId = e.dataTransfer.getData("text/plain");
    if (!iconId) return;

    // Only place if count > 0
    const iconData = iconCounts[iconId];
    if (iconData && iconData.count > 0) {
      const rect: DOMRect = e.currentTarget.getBoundingClientRect();
      const x: number = ((e.clientX - rect.left) / rect.width) * 100;
      const y: number = ((e.clientY - rect.top) / rect.height) * 100;

      setPlacedIcons([
        ...placedIcons,
        {
          ...iconData.icon,
          x,
          y,
          id: `${iconData.icon.id}-${Date.now()}` // unique id for each placement
        }
      ]);
      // decrease icon count
      setIconCounts(prev => ({
        ...prev,
        [iconId]: {
          ...prev[iconId],
          count: prev[iconId].count - 1
        }
      }));
    }
  };
  // Remove icon from map and restore count
  const removeIcon: RemoveIcon = (id: string): void => {
    const iconToRemove = placedIcons.find((icon) => icon.id === id);
    if (iconToRemove) {
      // restore icon count
      const originalIconId = iconToRemove.id.split('-')[0];
      setIconCounts(prev => ({
        ...prev,
        [originalIconId]: {
          ...prev[originalIconId],
          count: prev[originalIconId].count + 1
        }
      }));
    }
    setPlacedIcons(placedIcons.filter((icon) => icon.id !== id));
  };
  // Handle map submission
  const handleSubmit = async () => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      const placements = placedIcons.map(icon => ({
        iconId: icon.id.split('-')[0],
        label: icon.label,
        x: icon.x,
        y: icon.y,
      }));
      
      const mapData = {
        ...studentInfo,
        timestamp: new Date().toISOString(),
        placements
      };
      
      // Build snapshot for API submission
      const snapshot = buildMappingSnapshot(placements, {
        studentId: studentInfo.studentId,
        studentName: studentInfo.studentName,
        attempt: 1,
      });
      
      const payload = {
        unitId,
        postClass,
        snapshot,
      };
      
      console.log('📤 Submitting mapping game:', payload);
      
      const response = await fetch(`${API_BASE_URL}/games/mapping`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Submit error:', errorData);
        throw new Error(errorData.error || `Failed to submit: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('✅ Mapping game submitted successfully:', result);
      
      // Call onMapReady if provided
      if (onMapReady) {
        onMapReady(mapData);
      }
      
      setShowPopup(true);
    } catch (error) {
      console.error('Error submitting mapping game:', error);
      alert('Failed to submit game data. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  // FinishPopup related handlers
  const handlePlayAgain = () => {
    setShowPopup(false);
    setPlacedIcons([]);
    setIconCounts(INITIAL_ICON_COUNTS);
  };
  const handleLeave = () => {
    setShowPopup(false);
    window.location.href = "/studenthomepage";
  };

  const handleStartGame = () => {
    setShowInstructions(false);
  };

  return (
    <>
      {/* Instructions popup on game load */}
      <InstructionsPopup 
        open={showInstructions} 
        onStart={handleStartGame}
      />

      <div className="flex flex-col justify-between h-full">
        {/* Header - simple and direct */}
        <div className="text-center">
          <h1 className="inline-block bg-yellow-400 text-white text-2xl px-6 py-2 rounded-full">
            Let's Build Your Map!
          </h1>
        </div>

        {/* Spacer to push content to center */}
        <div className="flex-grow"></div>

        {/* Main content area */}
        <div className="flex-1 flex gap-2">
          {/* Map area */}
          <div
            className="flex-1 relative bg-cover bg-center rounded-3xl shadow-inner w-full max-w-full aspect-[1120/500] bg-gray-300"
            style={{
              backgroundImage: 'url(/VancouverMap.png)'
            }}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
          >
            {/* Icon palette */}
            <div className="absolute left-4 top-4 bg-white rounded-2xl p-2 shadow-lg w-24 h-[468px]">
              <div className="flex flex-col justify-between h-full">
                {Object.entries(iconCounts).map(([iconId, { icon, count }]) => (
                  <div
                    key={icon.id}
                    draggable={count > 0}
                    onDragStart={(e) => {
                      if (count > 0) {
                        e.dataTransfer.setData("text/plain", iconId);
                        e.dataTransfer.effectAllowed = "move";
                      }
                    }}
                    className={`w-20 h-12 rounded-full flex flex-col items-center justify-center cursor-move transition-colors ${
                      count > 0
                        ? 'bg-yellow-500 hover:bg-yellow-400'
                        : 'bg-gray-700 cursor-not-allowed opacity-50'
                    }`}
                    title={count > 0 ? icon.label : 'No more left'}
                  >
                    <span>{icon.iconComponent}</span>
                    <span className="text-xs text-white">{icon.label} {count > 1 ? `(${count})` : ''}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Placed icons */}
            {placedIcons.map(icon => (
              <div
                key={icon.id}
                className="absolute w-12 h-12 bg-red-400 rounded-full flex flex-col items-center justify-center cursor-pointer hover:bg-red-600 transition-all hover:scale-110 shadow-lg -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${icon.x}%`,
                  top: `${icon.y}%`
                }}
                onClick={() => removeIcon(icon.id)}
                title="Click to remove"
              >
                <span className="text-2xl">{icon.iconComponent}</span>
              </div>
            ))}

            {/* Drop zone indicator */}
            {placedIcons.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <p className="text-white bg-red-500/50 px-6 py-3 rounded-2xl font-semibold text-2xl">
                  Drop icons here to mark locations
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Spacer to push content to center */}
        <div className="flex-grow"></div>

        {/* Submit my map button, will call a popup */}
        <div className="text-center">
          <button
            onClick={handleSubmit}
            disabled={placedIcons.length === 0 || isSubmitting}
            className="bg-orange-400 text-white text-2xl px-6 py-2 rounded-full font-bold hover:bg-yellow-500 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Submit my map! →'}
          </button>
        </div>
      </div>

      {/* Use FinishPopup for the final confirmation */}
      <FinishPopup
        open={showPopup}
        title="Great job!"
        message={`You placed ${placedIcons.length} locations on your map! Would you like to play again or leave?`}
        onPlayAgain={handlePlayAgain}
        onLeave={handleLeave}
      />
    </>
  );
}