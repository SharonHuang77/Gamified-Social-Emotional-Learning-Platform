import React, { useState } from 'react';

type SearchBarProps = {
  onSearch?: (query: string) => void;
  placeholder?: string;
};

const SearchBar: React.FC<SearchBarProps> = ({ 
  onSearch, 
  placeholder = "Search Student" 
}) => {
  const [query, setQuery] = useState<string>('');
  
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch(query);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setQuery(newValue);
    // Live filtering: update parent immediately as user types
    if (onSearch) {
      onSearch(newValue);
    }
  };
  
  return (
    <div className="flex items-center gap-4 px-2 py-2 bg-[#FFF8E7] rounded-full min-h-[3rem]">
      {/* Search Icon */}
      <div className="w-12 h-12 flex-shrink-0 rounded-full p-2 flex items-center justify-center">
        <img src="/search.svg" alt="Search" className="w-full h-full" />
      </div>
      
      {/* Input field */}
      <input
        type="text"
        value={query}
        onChange={handleChange}
        onKeyPress={handleKeyPress}
        placeholder={placeholder}
        className="flex-1 bg-transparent outline-none text-3xl placeholder:text-[#754024]/50 text-[#754024] font-chelsea"
      />
      
      {/* Clear button */}
      <button
        type="button"
        onClick={() => {
          setQuery('');
          if (onSearch) {
            onSearch('');
          }
        }}
        disabled={!query}
        className="w-12 h-12 flex-shrink-0 bg-[#754024]/50 rounded-full flex items-center justify-center text-xl font-bold text-[#FFF8E7] hover:bg-[#522504]/60 transition-colors disabled:opacity-0 disabled:pointer-events-none"
      >
        ✕
      </button>
    </div>
  );
};

export default SearchBar;