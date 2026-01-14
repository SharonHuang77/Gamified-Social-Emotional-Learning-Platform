import React, { useState } from 'react';

interface UnitComponentProps {
  imgSrc: string;
  label: string;
  onClick?: () => void;
}

const UnitComponent: React.FC<UnitComponentProps> = ({ imgSrc, label, onClick }) => {
  const [showPopup, setShowPopup] = useState(false);
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      setShowPopup(true);
    }
  };
  return (
    <>
      <div
        className="flex flex-col items-center gap-2 px-2 py-2 transition-all duration-200 rounded-2xl hover:shadow-2xl hover:scale-105 group"
        style={{ width: 180, height: 'auto' }}
      >
        
        {/* Image section */}
        <div className="w-full h-[120px] flex items-center justify-center cursor-pointer" onClick={handleClick}>
          <img
            src={imgSrc}
            alt={label}
            className="object-contain w-full h-full"
          />
        </div>

        {/* Label as button */}
        <button
          className="w-32 flex items-center justify-center bg-[#754024] rounded-full text-[#FFF8E7] text-2xl p-1 font-chelsea transition-colors duration-200 group-hover:bg-yellow-500 group-hover:text-[#754024] focus:outline-none focus:ring-2 focus:ring-yellow-400"
          onClick={handleClick}
        >
          {label}
        </button>
      </div>

      {/* Page-level popup */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl p-8 min-w-[260px] flex flex-col items-center">
            <div className="text-2xl font-chelsea mb-4 text-[#754024]">{label} didn't open yet, please stay tuned!</div>
            <button
              className="mt-2 px-6 py-2 bg-yellow-500 text-white rounded-full font-bold hover:bg-yellow-400"
              onClick={() => setShowPopup(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default UnitComponent;