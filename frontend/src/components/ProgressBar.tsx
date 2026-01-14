
const TenBlockProgressBar = ({ progress = 0.6, label = "Units Completed" }) => {
  // progress: from 0.0 to 1.0, representing 0% to 100%
  const filledBlocks = Math.round(progress * 10);
  const percentage = Math.round(progress * 100);
  return (
    <div className="relative px-2 py-2 gap-2 flex flex-col items-start">
      {/* Label - positioned on top */}
          <p className="text-3xl text-left font-chelsea text-[#754024]"
          >
            {label} ({percentage}%)
          </p>
      {/* The actual progress bar - simple flex container */}
      <div className="flex gap-2">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className={`w-9 h-9 rounded-xl ${
              i < filledBlocks ? 'bg-[#D5D863]' : 'bg-[#EFDDA3]'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default TenBlockProgressBar;