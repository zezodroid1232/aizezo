import React from 'react';
import { SearchMode } from '../types';

interface SearchModeTabsProps {
  selectedMode: SearchMode;
  onSelectMode: (mode: SearchMode) => void;
  disabled?: boolean;
}

const TABS: { id: SearchMode, label: string }[] = [
    { id: 'general', label: 'بحث متكامل' },
    { id: 'chat', label: 'مساعد ZEZOAI' },
    { id: 'url', label: 'بحث في رابط' },
    { id: 'pdf', label: 'بحث في PDF' },
    { id: 'image', label: 'تحليل صورة' },
];

const SearchModeTabs: React.FC<SearchModeTabsProps> = ({ selectedMode, onSelectMode, disabled }) => {
  return (
    <div className="w-full flex justify-center animate-fade-in" style={{animationDelay: '100ms'}}>
      <div className="relative p-1.5 flex space-x-2 space-x-reverse rounded-full bg-slate-800/60 backdrop-blur-sm border border-slate-700 overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => onSelectMode(tab.id)}
            disabled={disabled}
            className={`relative whitespace-nowrap px-4 sm:px-6 py-2 text-md font-medium transition-colors duration-300 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-opacity-75
              ${disabled ? 'cursor-not-allowed opacity-60' : ''}
              ${selectedMode === tab.id
                ? 'text-white bg-sky-500/80'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }
            `}
            role="tab"
            aria-selected={selectedMode === tab.id}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchModeTabs;
