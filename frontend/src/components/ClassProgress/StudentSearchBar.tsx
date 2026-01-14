import React, { useState, useEffect } from 'react';

type SearchBarProps = {
  value?: string;                  // NEW: controlled value
  onChange?: (v: string) => void;  // NEW: live-change callback
  onSearch?: (query: string) => void;
  placeholder?: string;
};

const StudentSearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onSearch,
  placeholder = 'Search Student',
}) => {
  // Works as controlled if value provided; otherwise internal state
  const [internal, setInternal] = useState('');
  const q = value ?? internal;

  useEffect(() => {
    if (value === undefined) return;
    setInternal(value);
  }, [value]);

  const setQ = (v: string) => {
    if (onChange) onChange(v);
    if (value === undefined) setInternal(v);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSearch) onSearch(q);
  };

  return (
    <div className="flex items-center gap-4 px-2 py-2 bg-[#FFF8E7] rounded-full min-h-[3rem]">
      <div className="w-12 h-12 flex-shrink-0 rounded-full p-2 flex items-center justify-center">
        <img src="/search.svg" alt="Search" className="w-full h-full" />
      </div>

      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="flex-1 bg-transparent outline-none text-3xl placeholder:text-[#754024]/50 text-[#754024] font-chelsea"
      />

      <button
        type="button"
        onClick={() => setQ('')}
        disabled={!q}
        className="w-12 h-12 flex-shrink-0 bg-[#754024]/50 rounded-full flex items-center justify-center text-xl font-bold text-[#FFF8E7] hover:bg-[#522504]/60 transition-colors disabled:opacity-0 disabled:pointer-events-none"
        aria-label="Clear search"
      >
        ✕
      </button>
    </div>
  );
};

export default StudentSearchBar;