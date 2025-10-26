import React, { useState, useRef } from 'react';
import SearchIcon from './icons/SearchIcon';
import InfoIcon from './icons/InfoIcon';
import Tooltip from './Tooltip';
import ToggleSwitch from './ToggleSwitch';
import ImageIcon from './icons/ImageIcon';

interface SearchInputProps {
  onSearch: (query: string, isSocial: boolean, image: File | null) => void;
  isLoading: boolean;
}

const SUPPORTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const SearchInput: React.FC<SearchInputProps> = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');
  const [isSocialSearch, setIsSocialSearch] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!SUPPORTED_MIME_TYPES.includes(file.type)) {
        setError("الرجاء اختيار ملف صورة صالح (JPEG, PNG, WebP).");
        return;
      }
      setImageFile(file);
      setError(null);
      // Revoke previous URL if it exists to prevent memory leaks
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  };

  const clearImage = () => {
    setImageFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (query.trim() || imageFile) {
      onSearch(query.trim(), isSocialSearch, imageFile);
    }
  };

  const tooltipContent = (
    <p>
      أدخل استعلامك هنا. يمكنك إرفاق صورة لتوفير سياق إضافي لبحثك، مما يتيح البحث متعدد الوسائط.
    </p>
  );

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <input
            type="file"
            accept={SUPPORTED_MIME_TYPES.join(',')}
            onChange={handleFileChange}
            className="hidden"
            ref={fileInputRef}
            disabled={isLoading}
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-4">
              <Tooltip content={tooltipContent}>
                  <InfoIcon className="w-5 h-5 text-slate-400 transition-colors duration-300" />
              </Tooltip>
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اسأل عن أي شيء أو أرفق صورة للبحث المتكامل..."
            disabled={isLoading}
            className="w-full pl-12 pr-24 py-3 bg-slate-800/30 backdrop-blur-sm border border-slate-700/80 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/60 transition-all duration-300"
          />
          <div className="absolute inset-y-0 right-0 flex items-center pr-2">
             <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="group flex items-center justify-center w-10 h-10 text-slate-400 hover:text-sky-400 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors duration-300 rounded-full"
              aria-label="Attach Image"
            >
              <ImageIcon className="w-6 h-6 transform group-hover:scale-110 transition-transform" />
            </button>
            <button
              type="submit"
              disabled={isLoading || (!query.trim() && !imageFile)}
              className="group flex items-center justify-center w-10 h-10 text-slate-400 hover:text-sky-400 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors duration-300 rounded-full"
              aria-label="Search"
            >
              <SearchIcon className="w-6 h-6 transform group-hover:scale-110 transition-transform" />
            </button>
          </div>
        </div>
      </form>

      {previewUrl && (
        <div className="relative group mt-4 w-40 mx-auto animate-fade-in">
          <img src={previewUrl} alt="Preview" className="w-full object-contain rounded-lg border-2 border-slate-700"/>
          <button 
              type="button"
              onClick={clearImage}
              disabled={isLoading}
              className="absolute -top-2 -right-2 bg-slate-900/60 hover:bg-red-600/80 text-white rounded-full p-1.5 transition-all duration-300 opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-red-500"
              aria-label="إزالة الصورة"
          >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
          </button>
        </div>
      )}
      {error && <p className="text-red-400 text-sm mt-2 text-center">{error}</p>}

      {!imageFile && (
        <div className="flex justify-center mt-4 animate-fade-in" style={{ animationDelay: '200ms' }}>
          <ToggleSwitch
              id="social-toggle"
              checked={isSocialSearch}
              onChange={setIsSocialSearch}
              disabled={isLoading}
              label="البحث في وسائل التواصل الاجتماعي"
          />
        </div>
      )}
    </div>
  );
};

export default SearchInput;
