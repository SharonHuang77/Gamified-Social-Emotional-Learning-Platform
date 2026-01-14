import { useEffect, useRef, useState } from "react";
import { FaCog } from "react-icons/fa";


export default function SettingDropdown({ triggerClassName = "", onColorChange, current }: { triggerClassName?: string; onColorChange: (c:string)=>void; current?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const colors = [
    { name: "Primary Green", value: "#6C9747" },
    { name: "Pastel Orange", value: "#F2C97D" },
    { name: "Sky Blue", value: "#78A9CF" },
    { name: "Soft Purple", value: "#C9A8D4" },
  ];


  return (
    <div ref={ref} className="relative">
      <button
        aria-label="Settings"
        className={triggerClassName}
        onClick={() => setOpen(v => !v)}
      >
        <FaCog className="text-3xl" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-[#FFF8E7] rounded-xl shadow-lg p-4 text-black z-50">
          <p className="text-2xl font-chelsea text-[#6C9747]">Settings</p>
          <div className="mt-3 space-y-1 text-sm">
            <p className="font-2xl mb-1 font-chelsea text-[#754024]">Background color</p>
            {colors.map(c => (
              <button
                key={c.value}
                onClick={() => { onColorChange(c.value) }}
                className={`flex items-center justify-between w-full px-3 py-2 rounded-lg bg-[#F2EBE3] hover:bg-white ${
                  current === c.value ? "ring-2 ring-[#6C9747]" : ""
                }`}
              >
                <span>{c.name}</span>
                <span
                  className="w-5 h-5 rounded-full border"
                  style={{ backgroundColor: c.value }}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
