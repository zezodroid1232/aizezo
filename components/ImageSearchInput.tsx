import React, { useState, useRef } from 'react';
import SearchIcon from './icons/SearchIcon';
import ImageIcon from './icons/ImageIcon';
import { fileToBase64 } from '../utils/imageUtils';

interface ImageSearchInputProps {
  onSearch: (imageData: { base64: string, mimeType: string }, query: string) => void;
  isLoading: boolean;
}

const SUPPORTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const ImageSearchInput: React.FC<ImageSearchInputProps> = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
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

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (query.trim() && imageFile) {
        setIsProcessing(true);
        setError(null);
        try {
            const base64 = await fileToBase64(imageFile);
            onSearch({ base64, mimeType: imageFile.type }, query.trim());
        } catch (e) {
            console.error("Failed to process image:", e);
            setError("فشل في معالجة الصورة.");
        } finally {
            setIsProcessing(false);
        }
    }
  };

  const triggerFileSelect = () => {
      fileInputRef.current?.click();
  }

  const clearImage = () => {
      setImageFile(null);
      if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
          setPreviewUrl(null);
      }
      if (fileInputRef.current) {
          fileInputRef.current.value = "";
      }
  }

  const isSubmitDisabled = isLoading || isProcessing || !imageFile || !query.trim();

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
            <input
                type="file"
                accept={SUPPORTED_MIME_TYPES.join(',')}
                onChange={handleFileChange}
                className="hidden"
                ref={fileInputRef}
                disabled={isLoading || isProcessing}
            />
            {!previewUrl ? (
                <button
                    type="button"
                    onClick={triggerFileSelect}
                    disabled={isLoading || isProcessing}
                    className="w-full flex flex-col items-center justify-center space-y-2 px-4 py-8 bg-slate-800/30 backdrop-blur-sm border-2 border-dashed border-slate-700/80 rounded-xl text-slate-300 hover:border-sky-500/80 hover:bg-slate-700/40 focus:outline-none focus:ring-2 focus:ring-sky-500/60 transition-all duration-300 disabled:opacity-50 disabled:cursor-wait"
                >
                    <ImageIcon className="w-10 h-10"/>
                    <span className="font-semibold">{isProcessing ? '...جاري المعالجة' : 'اختر صورة لتحليلها'}</span>
                </button>
            ) : (
                <div className="relative group">
                    <img src={previewUrl} alt="Preview" className="w-full max-h-72 object-contain rounded-lg border-2 border-slate-700"/>
                    <button 
                        type="button"
                        onClick={clearImage}
                        disabled={isLoading || isProcessing}
                        className="absolute top-2 right-2 bg-slate-900/60 hover:bg-red-600/80 text-white rounded-full p-2 transition-all duration-300 opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-red-500"
                        aria-label="إزالة الصورة"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    </button>
                </div>
            )}
            {error && <p className="text-red-400 text-sm mt-2 text-center">{error}</p>}
        </div>

        <div className="relative">
           <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اسأل عن الصورة..."
            disabled={isLoading || isProcessing || !imageFile}
            required
            className="w-full pr-4 pl-12 py-3 bg-slate-800/30 backdrop-blur-sm border border-slate-700/80 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/60 transition-all duration-300 disabled:bg-slate-800/80 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={isSubmitDisabled}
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

export default ImageSearchInput;
