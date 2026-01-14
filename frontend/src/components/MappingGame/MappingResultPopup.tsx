
import html2canvas from 'html2canvas';
import React, { useRef } from 'react';
import { IoBookOutline, IoFastFoodOutline, IoFilmOutline, IoHomeOutline, IoSchoolOutline, IoStorefrontOutline } from "react-icons/io5";
import { PiPark } from 'react-icons/pi';
import type { MapData } from '../../../types/types';
import PopOutFrame from '../PopupFrame';

function MappingResultPopup({ 
  mapData, 
  onClose 
}: { 
  mapData: MapData; 
  onClose: () => void;
}) {
  // IconID to iconComponent mapping
  const iconMap: Record<string, React.ReactNode> = {
    home: <IoHomeOutline size={16} />,
    book: <IoBookOutline size={16} />,
    shop: <IoStorefrontOutline size={16} />,
    film: <IoFilmOutline size={16} />,
    food: <IoFastFoodOutline size={16} />,
    park: <PiPark size={16} />,
    school: <IoSchoolOutline size={16} />,
  };

  // Reference to the map area for image export
  const mapAreaRef = useRef<HTMLDivElement>(null);

  // Function to handle image export
  const handleExportImage = async () => {
    if (mapAreaRef.current) {
      const canvas = await html2canvas(mapAreaRef.current, {
        backgroundColor: null,
        useCORS: true
      });
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${mapData.studentName}-map.png`;
      a.click();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50"
        onClick={onClose}
      />
      
      {/* Popup window using PopOutFrame */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50">
        <PopOutFrame>
          <div className="h-full flex flex-col">

            {/* Header */}
            <div className="p-2 border-b flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-600 text-left">{mapData.studentName}'s Map Result</h2>
                <p className="text-sm text-gray-600">
                  Student ID: {mapData.studentId} | Submitted: {new Date(mapData.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
            
            {/* Map display area */}
            <div className="flex-1 flex items-center justify-center p-2">
              <div 
                ref={mapAreaRef}
                className="relative bg-cover bg-center rounded-lg shadow-inner bg-gray-200 max-w-full w-full aspect-[1120/500]"
                style={{ 
                  backgroundImage: 'url(/VancouverMap.png)'
                }}
              >

                {/* Placed icons */}
                {mapData.placements.map((placement, index) => (
                  <div
                    key={`${placement.iconId}-${index}`}
                    className="absolute w-8 h-8 bg-red-500 rounded-full flex flex-col items-center justify-center shadow-lg -translate-x-1/2 -translate-y-1/2"
                    style={{ 
                      left: `${placement.x}%`, 
                      top: `${placement.y}%`
                    }}
                    title={placement.label}
                  >
                    <span className="text-xl">{iconMap[placement.iconId] ?? ''}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Footer with actions */}
            <div className="p-2 border-t flex justify-between">
              <div className="text-sm text-gray-600 text-left">
                <p>Total {mapData.placements.length} Locations mapped by {mapData.studentName}:</p>
                <p>
                  {
                    Object.entries(
                      mapData.placements.reduce((acc, p) => {
                        acc[p.label] = (acc[p.label] || 0) + 1;
                        return acc;
                      }, {} as Record<string, number>)
                    )
                    .map(([label, count]) => count > 1 ? `${label}(${count})` : label)
                    .join(', ')
                  }
                </p>
              </div>
              <div className="space-x-2">

                {/* Export and Close buttons */}
                <button 
                  onClick={handleExportImage}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Export as Image
                </button>
                <button 
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </PopOutFrame>
      </div>
    </>
  );
}

export default MappingResultPopup;