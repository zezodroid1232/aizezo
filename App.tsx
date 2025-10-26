import React, { useState, useEffect } from 'react';
import { Chat } from '@google/genai';
import SearchInput from './components/SearchInput';
import UrlSearchInput from './components/UrlSearchInput';
import PdfSearchInput from './components/PdfSearchInput';
import ImageSearchInput from './components/ImageSearchInput';
import ChatInterface from './components/ChatInterface';
import LoadingSpinner from './components/LoadingSpinner';
import ResultDisplay from './components/ResultDisplay';
import SearchModeTabs from './components/SearchModeTabs';
import { SearchResult, SearchMode, ChatMessage } from './types';
import * as geminiService from './services/geminiService';

const App: React.FC = () => {
  const [searchMode, setSearchMode] = useState<SearchMode>('general');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State for Chat mode
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    if (searchMode === 'chat' && !chatSession) {
      const newChat = geminiService.initializeChat();
      setChatSession(newChat);
      // Reset messages and add introductory message from ZEZOAI
      setChatMessages([{
          id: `zezoai_intro_${Date.now()}`,
          sender: 'bot',
          text: "أهلاً بك، أنا ZEZOAI، مساعدك الذكي. كيف يمكنني خدمتك اليوم؟",
      }]);
    }
  }, [searchMode, chatSession]);

  const handleSearch = async (performSearch: () => Promise<SearchResult>) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const searchResult = await performSearch();
      setResult(searchResult);
    } catch (e: any) {
      console.error(e);
      setError('حدث خطأ غير متوقع أثناء البحث. الرجاء التحقق من اتصالك والمحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGeneralSearch = (query: string, isSocial: boolean, image: File | null) => {
    handleSearch(() => geminiService.unifiedSearch(query, isSocial, image));
  };

  const handleUrlSearch = (url: string, query: string) => {
    handleSearch(() => geminiService.urlSearch(url, query));
  };

  const handlePdfSearch = (pdfText: string, query: string) => {
    handleSearch(() => geminiService.pdfSearch(pdfText, query));
  };
  
  const handleImageSearch = (imageData: { base64: string, mimeType: string }, query: string) => {
    handleSearch(() => geminiService.imageQandASearch(imageData, query));
  };
  
  const renderContent = () => {
    if (searchMode === 'chat') {
        return (
            <ChatInterface 
                chatSession={chatSession}
                messages={chatMessages}
                setMessages={setChatMessages}
            />
        );
    }

    return (
      <>
        <div className="mt-6 animate-fade-in">
          {
            {
              'general': <SearchInput onSearch={handleGeneralSearch} isLoading={isLoading} />,
              'url': <UrlSearchInput onSearch={handleUrlSearch} isLoading={isLoading} />,
              'pdf': <PdfSearchInput onSearch={handlePdfSearch} isLoading={isLoading} />,
              'image': <ImageSearchInput onSearch={handleImageSearch} isLoading={isLoading} />,
            }[searchMode]
          }
        </div>
        {isLoading && <LoadingSpinner />}
        {error && <p className="text-red-400 text-center mt-6 bg-red-900/30 p-3 rounded-lg">{error}</p>}
        {result && <ResultDisplay result={result} />}
      </>
    );
  };

  return (
    <div className="min-h-screen font-sans flex flex-col items-center py-6 sm:py-10 px-4 bg-slate-900 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(30,144,255,0.3),rgba(255,255,255,0))]">
      <div className="w-full max-w-5xl flex flex-col flex-grow">
        <header className="w-full text-center mb-6 sm:mb-8 animate-fade-in">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-500 pb-2">
            ZEZOAI Search & Chat
          </h1>
          <p className="text-slate-400 mt-2 text-md sm:text-lg">
            تجربتك المتكاملة للبحث والدردشة مع الذكاء الاصطناعي
          </p>
        </header>

        <main className="w-full flex-grow flex flex-col">
          <SearchModeTabs selectedMode={searchMode} onSelectMode={setSearchMode} disabled={isLoading} />
          {renderContent()}
        </main>

        <footer className="w-full text-center mt-12 text-slate-500 text-sm">
          <p>
            Developed by Eng. Ziad Seyad Apdelnapy with Google Gemini API
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
