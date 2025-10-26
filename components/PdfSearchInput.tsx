import React, { useState, useRef } from 'react';
import SearchIcon from './icons/SearchIcon';
import UploadIcon from './icons/UploadIcon';
import { extractTextFromPdf } from '../utils/pdfExtractor';

interface PdfSearchInputProps {
  onSearch: (pdfText: string, query: string) => void;
  isLoading: boolean;
}

const PdfSearchInput: React.FC<PdfSearchInputProps> = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfText, setPdfText] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      setError(null);
      setIsExtracting(true);
      setPdfText(null);
      try {
        const text = await extractTextFromPdf(file);
        setPdfText(text);
      } catch (e) {
        console.error("Failed to extract text from PDF:", e);
        setError("فشل في قراءة ملف PDF. قد يكون الملف تالفًا أو غير مدعوم.");
        setPdfFile(null);
      } finally {
        setIsExtracting(false);
      }
    } else {
        setError("الرجاء اختيار ملف PDF صالح.");
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (query.trim() && pdfText) {
      onSearch(pdfText, query.trim());
    }
  };

  const triggerFileSelect = () => {
      fileInputRef.current?.click();
  }

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
            <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
                ref={fileInputRef}
                disabled={isLoading || isExtracting}
            />
            <button
                type="button"
                onClick={triggerFileSelect}
                disabled={isLoading || isExtracting}
                className="w-full flex items-center justify-center space-x-3 space-x-reverse px-4 py-3 bg-slate-800/30 backdrop-blur-sm border border-slate-700/80 rounded-full text-white placeholder-slate-400 hover:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sky-500/60 transition-all duration-300 disabled:opacity-50 disabled:cursor-wait"
            >
                <UploadIcon className={`w-6 h-6 ${isExtracting ? 'animate-pulse' : ''}`}/>
                <span>{isExtracting ? '...جاري استخلاص النص' : (pdfFile ? pdfFile.name : 'اختر ملف PDF لتحليله')}</span>
            </button>
            {error && <p className="text-red-400 text-sm mt-2 text-center">{error}</p>}
        </div>

        <div className="relative">
           <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اسأل أي شيء عن محتوى الـ PDF..."
            disabled={isLoading || !pdfText || isExtracting}
            required
            className="w-full pr-4 pl-12 py-3 bg-slate-800/30 backdrop-blur-sm border border-slate-700/80 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/60 transition-all duration-300 disabled:bg-slate-800/80 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={isLoading || !pdfText || !query.trim()}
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

export default PdfSearchInput;
