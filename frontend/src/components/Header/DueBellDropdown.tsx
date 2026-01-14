import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaBell } from "react-icons/fa";

export type DueItem = {
  id: string;
  title: string;
  dueAt: string;
  href?: string;
};

interface DueBellDropdownProps {
  items: DueItem[];
  className?: string;
  ariaLabel?: string;
}

const DueBellDropdown: React.FC<DueBellDropdownProps> = ({
  items,
  className,
  ariaLabel = "Notifications",
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  // ✅ close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // ✅ Sort upcoming dues
  const upcoming = useMemo(() => {
    const today = new Date();
    const startOfToday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    return [...items]
      .filter(i => new Date(i.dueAt) >= startOfToday)
      .sort((a, b) => +new Date(a.dueAt) - +new Date(b.dueAt));
  }, [items]);

  // ✅ date display
  const fmt = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div ref={ref} className="relative">
      {/* ✅ Bell Icon */}
      <button
        aria-label={ariaLabel}
        className={className}
        onClick={() => setOpen(v => !v)}
      >
        <FaBell className="text-3xl" />
      </button>

      {/* ✅ Styled dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-[#FFF8E7] rounded-xl shadow-lg p-4 text-black z-50">

          {/* ✅ Header title */}
          <p className="text-2xl font-semibold text-[#6C9747] font-chelsea">
            Upcoming Games
          </p>

          {/* ✅ Items */}
          <div className="mt-3 space-y-3 text-lg text-[#754024] font-chelsea">
            {upcoming.length === 0 && (
              <p className="opacity-70 text-xl">No upcoming dues 🎉</p>
            )}

            {upcoming.map(item => (
              <div
                key={item.id}
                className="flex items-center justify-between bg-[#FFF3C4] px-3 py-2 rounded-lg border border-[#F5E6A7]"
              >
                <div className="flex-1">
                  <p className="text-lg leading-tight">{item.title}</p>
                  <p className="text-sm text-[#6C9747] mt-0.5">
                    Open Until {fmt(item.dueAt)}
                  </p>
                </div>

                {item.href && (
                  <a
                    href={item.href}
                    className="text-sm ml-3 text-[#6C9747] underline hover:text-[#55823A]"
                  >
                    Open
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DueBellDropdown;