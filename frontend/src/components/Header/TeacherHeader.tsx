import React from 'react';
import { useNavigate } from 'react-router-dom';
// import DueBellDropdown, { type DueItem } from './DueBellDropdown';
import HelperDropdown from './HelperDropdown';
import SettingDropdown from './SettingDropdown';

interface HeaderProps {
  firstName: string;
  onBgColorChange: (color: string) => void;
  currentBg: string; // make this required
}

const Header: React.FC<HeaderProps> = ({ firstName, onBgColorChange, currentBg }) => {
  const navigate = useNavigate();
  const handleClick = (path: string) => navigate(path);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

  // const dueItems: DueItem[] = [
  // { id: "1", title: "Unit 1 pre-class", dueAt: "2025-11-10T23:59:00", href: "/games/unit1" },
  // { id: "2", title: "Unit 1 post-class", dueAt: "2025-11-14T18:00:00", href: "/games/unit1" },
  // { id: "3", title: "Unit 2 pre-class", dueAt: "2025-11-17T09:00:00", href: "/games/unit2" },
  // ];

  const ICON_BTN =
    "w-12 h-12 inline-flex items-center justify-center " +
    "rounded-md text-white " +
    "bg-transparent hover:bg-white/10 " +
    "p-0 m-0 border-0 leading-none " +
    "appearance-none [-webkit-appearance:none] " +
    "focus:outline-none focus:ring-2 focus:ring-white/30";
  
  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      navigate("/signin");
      window.location.reload(); // refresh so header disappears
    } catch (err) {
      console.error("Logout failed", err);
    }
  };
  return (
    <header
      className="w-full transition-colors duration-200"  // smooth color change
      style={{ backgroundColor: currentBg }}
    >
      <div className="w-full flex items-center justify-between flex-nowrap gap-6 px-8 py-4">
        {/* Left: avatar + greeting */}
        <div
          className="flex items-center gap-3 shrink-0 cursor-pointer select-none group"
          onClick={() => handleClick('/teacherhomepage')}
        >
          <img src="/avatar.jpeg" alt="User Headshot" className="w-10 h-10 rounded-full" />
          <span className="text-white text-2xl whitespace-nowrap group-hover:text-black transition-colors duration-200 font-chelsea">
            Welcome, {firstName}!
          </span>
        </div>

        {/* Middle: nav buttons */}
        <nav className="flex-1">
          <ul className="flex justify-center gap-6 flex-nowrap overflow-x-auto">
            <li>
              <button
                onClick={() => handleClick('/teacherhomepage')}
                className="whitespace-nowrap bg-[rgba(220,176,216,1)] hover:bg-[rgba(200,156,196,1)] text-white font-chelsea text-2xl md:text-3xl px-6 py-2 rounded-full"
              >
                Home
              </button>
            </li>
            <li>
              <button
                onClick={() => handleClick('/studentoverview')}
                className="whitespace-nowrap bg-[rgba(220,176,216,1)] hover:bg-[rgba(200,156,196,1)] text-white font-chelsea text-2xl md:text-3xl px-6 py-2 rounded-full"
              >
                Student Overview
              </button>
            </li>
            <li>
              <button
                onClick={() => handleClick('/classprogress')}
                className="whitespace-nowrap bg-[rgba(220,176,216,1)] hover:bg-[rgba(200,156,196,1)] text-white font-chelsea text-2xl md:text-3xl px-6 py-2 rounded-full"
              >
                Progress
              </button>
            </li>
          </ul>
        </nav>

        {/* Right: icons */}
        <div className="flex items-center gap-4 shrink-0">
          {/* <DueBellDropdown items={dueItems} className={ICON_BTN} /> */}
          <HelperDropdown triggerClassName={ICON_BTN} />
          <SettingDropdown triggerClassName={ICON_BTN} onColorChange={onBgColorChange} current={currentBg} />
          <button
            onClick={handleLogout}
            className="
              whitespace-nowrap bg-red-600 hover:bg-red-700
              text-white font-chelsea text-xl
              px-4 py-2 rounded-full
              transition-colors duration-200
            "
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;