import React, { useState } from 'react';
import SearchIcon from './icons/SearchIcon';
import LinkIcon from './icons/LinkIcon';

interface UrlSearchInputProps {
  onSearch: (url: string, query: string) => void;
  isLoading: boolean;
}

const UrlSearchInput: React.FC<UrlSearchInputProps> = ({ onSearch, isLoading }) => {
  const [url, setUrl] = useState('');
  const [query, setQuery] = useState('');
  const [urlError, setUrlError] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setUrlError('');
    if (url.trim() && query.trim()) {
      try {
          new URL(url.trim());
          onSearch(url.trim(), query.trim());
      } catch (_) {
          setUrlError("الرجاء إدخال رابط صالح (e.g., https://example.com)");
      }
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="url-input" className="block text-slate-300 mb-2 text-center">أدخل الرابط لتحليله</label>
          <div className="relative">
            <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                <LinkIcon className="w-5 h-5 text-slate-400" />
            </div>
            <input
              id="url-input"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              disabled={isLoading}
              required
              aria-describedby="url-error"
              className={`w-full pr-12 pl-4 py-3 bg-slate-800/30 backdrop-blur-sm border ${urlError ? 'border-red-500/80' : 'border-slate-700/80'} rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 ${urlError ? 'focus:ring-red-500/60' : 'focus:ring-sky-500/60'} transition-all duration-300 text-left dir-ltr`}
            />
          </div>
          {urlError && <p id="url-error" className="text-red-400 text-sm mt-2 text-center">{urlError}</p>}
        </div>

        <div className="relative">
           <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ماذا تريد أن تعرف عن هذا الرابط؟"
            disabled={isLoading}
            required
            className="w-full pr-4 pl-12 py-3 bg-slate-800/30 backdrop-blur-sm border border-slate-700/80 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/60 transition-all duration-300"
          />
          <button
            type="submit"
            disabled={isLoading || !url.trim() || !query.trim()}
            className="group absolute inset-y-0 left-0 flex items-center justify-center w-12 h-full text-slate-400 hover:text-sky-400 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors duration-300 rounded-full"
            aria-label="Search"
          >
            <SearchIcon className="w-6 h-6 transform group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default UrlSearchInput;
