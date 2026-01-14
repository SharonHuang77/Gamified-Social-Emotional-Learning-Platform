import { useState, useRef, useEffect } from "react";
import { FaQuestionCircle } from "react-icons/fa";

export default function HelperDropdown({ triggerClassName = "" }: { triggerClassName?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        aria-label="Help"
        className={triggerClassName}
        onClick={() => setOpen(v => !v)}
      >
        <FaQuestionCircle className="text-3xl" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-[#FFF8E7] rounded-xl shadow-lg p-4 text-black z-50">
          <p className="text-2xl font-semibold text-[#6C9747]">Need Help?</p>

          <div className="mt-3 space-y-2 text-lg text-[#754024] font-chelsea">
            <p>📧 support@example.com</p>
            <p>📞 +1 (123) 456-7890</p>
            <p>🕒 Mon–Fri 9am–5pm</p>
          </div>
        </div>
      )}
    </div>
  );
}