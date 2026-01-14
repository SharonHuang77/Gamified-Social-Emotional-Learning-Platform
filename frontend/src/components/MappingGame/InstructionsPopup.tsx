import { useEffect, useRef } from "react";
import { IoBookOutline, IoFastFoodOutline, IoFilmOutline, IoHomeOutline, IoSchoolOutline, IoStorefrontOutline } from "react-icons/io5";
import { PiPark } from 'react-icons/pi';

type Props = {
  open: boolean;
  onStart: () => void;
};

export default function InstructionsPopup({ open, onStart }: Props) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (open && buttonRef.current) {
      buttonRef.current.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="instructions-title"
    >
      <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full p-6 animate-fadeIn">
        <h2 
          id="instructions-title"
          className="text-3xl font-bold text-center mb-4 text-yellow-500"
        >
          🗺️ How to Play
        </h2>

        <div className="space-y-3 text-base">
          {/* Step 1 */}
          <div className="bg-yellow-50 rounded-2xl p-3 border-2 border-yellow-200">
            <h3 className="font-bold text-yellow-600 mb-1 text-lg">
              📍 Step 1: Choose Your Icons
            </h3>
            <p className="text-gray-700 mb-2">
              Drag icons from the palette on the left side of the map:
            </p>
            <div className="flex flex-wrap gap-2 items-center justify-center">
              <div className="bg-yellow-500 text-white px-3 py-2 rounded-full flex items-center gap-1">
                <IoHomeOutline size={20} />
                <span className="text-sm">Home</span>
              </div>
              <div className="bg-yellow-500 text-white px-3 py-2 rounded-full flex items-center gap-1">
                <IoSchoolOutline size={20} />
                <span className="text-sm">School</span>
              </div>
              <div className="bg-yellow-500 text-white px-3 py-2 rounded-full flex items-center gap-1">
                <PiPark size={20} />
                <span className="text-sm">Park</span>
              </div>
              <div className="bg-yellow-500 text-white px-3 py-2 rounded-full flex items-center gap-1">
                <IoBookOutline size={20} />
                <span className="text-sm">Library</span>
              </div>
              <div className="bg-yellow-500 text-white px-3 py-2 rounded-full flex items-center gap-1">
                <IoStorefrontOutline size={20} />
                <span className="text-sm">Store</span>
              </div>
              <div className="bg-yellow-500 text-white px-3 py-2 rounded-full flex items-center gap-1">
                <IoFilmOutline size={20} />
                <span className="text-sm">Cinema</span>
              </div>
              <div className="bg-yellow-500 text-white px-3 py-2 rounded-full flex items-center gap-1">
                <IoFastFoodOutline size={20} />
                <span className="text-sm">Food</span>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-red-50 rounded-2xl p-3 border-2 border-red-200">
            <h3 className="font-bold text-red-600 mb-1 text-lg">
              🎯 Step 2: Drop on the Map
            </h3>
            <p className="text-gray-700">
              Drop the icons on the map where you think they belong. Each icon will appear as a{" "}
              <span className="inline-flex items-center justify-center w-8 h-8 bg-red-400 rounded-full text-white">
                📍
              </span>{" "}
              red marker on the map.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-orange-50 rounded-2xl p-3 border-2 border-orange-200">
            <h3 className="font-bold text-orange-600 mb-1 text-lg">
              ✏️ Step 3: Make Changes
            </h3>
            <p className="text-gray-700">
              Click on any placed marker to remove it and try again. You can rearrange your map as many times as you want!
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-green-50 rounded-2xl p-3 border-2 border-green-200">
            <h3 className="font-bold text-green-600 mb-1 text-lg">
              ✅ Step 4: Submit Your Map
            </h3>
            <p className="text-gray-700">
              When you're happy with your map, click the{" "}
              <span className="font-bold text-orange-500">"Submit my map!"</span>{" "}
              button at the bottom.
            </p>
          </div>
        </div>

        {/* Start button */}
        <div className="mt-5 text-center">
          <button
            ref={buttonRef}
            onClick={onStart}
            className="bg-yellow-400 hover:bg-yellow-500 text-white text-xl font-bold px-10 py-3 rounded-full transition-all transform hover:scale-105 shadow-lg"
          >
            Let's Start! 🚀
          </button>
        </div>
      </div>
    </div>
  );
}
