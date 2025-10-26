import React, { useState } from 'react';

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
}

const Tooltip: React.FC<TooltipProps> = ({ content, children }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className="relative flex items-center group"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      <div
        tabIndex={0}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
        role="button"
        aria-label="معلومات إضافية"
        className="cursor-pointer focus:outline-none"
      >
        {children}
      </div>
      <div
        className={`absolute bottom-full left-0 mb-2 w-64 p-3 bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg shadow-lg z-10 transition-all duration-300 transform ${isVisible ? 'opacity-100 visible scale-100' : 'opacity-0 invisible scale-95'}`}
        role="tooltip"
        aria-hidden={!isVisible}
      >
        {content}
        {/* Arrow */}
        <div className="absolute top-full left-3 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-slate-700"></div>
      </div>
    </div>
  );
};

export default Tooltip;
