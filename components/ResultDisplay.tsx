import React from 'react';
import { SearchResult } from '../types';
import LinkIcon from './icons/LinkIcon';
import DownloadIcon from './icons/DownloadIcon';

interface ResultDisplayProps {
  result: SearchResult;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  const formatText = (text: string) => {
    // A more robust markdown-like formatter for bold, italics, and lists
    const lines = text.split('\n');
    return lines.map((line, lineIndex) => {
      if (line.trim().startsWith('* ')) {
        return <li key={lineIndex} className="mb-2">{line.trim().substring(2)}</li>;
      }
      const parts = line.split(/(\*\*.*?\*\*|_.*?_)/g).filter(part => part);
      return (
        <p key={lineIndex} className="mb-4">
          {parts.map((part, partIndex) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={partIndex}>{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('_') && part.endsWith('_')) {
              return <em key={partIndex}>{part.slice(1, -1)}</em>;
            }
            return <span key={partIndex}>{part}</span>;
          })}
        </p>
      );
    });
  };

  const handleDownload = () => {
    if (!result.text) return;

    const blob = new Blob([result.text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'ZEZOAI-Response.txt');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 bg-slate-800/40 backdrop-blur-lg rounded-xl border border-slate-700/80 shadow-2xl shadow-black/20 animate-fade-in">
      <div className="flex justify-between items-center p-4 border-b border-slate-700">
        <h2 className="text-xl font-bold text-sky-400">إجابة ZEZOAI</h2>
        <button
          onClick={handleDownload}
          className="flex items-center space-x-2 space-x-reverse px-3 py-1.5 bg-slate-700/70 hover:bg-slate-600/80 rounded-md text-slate-300 hover:text-white transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-800 focus-visible:ring-sky-500"
          aria-label="تنزيل الرد"
        >
          <DownloadIcon className="w-5 h-5" />
          <span>تنزيل</span>
        </button>
      </div>

      <div className="p-6">
        <div className="prose prose-invert max-w-none text-slate-200 text-lg leading-relaxed selection:bg-sky-500 selection:text-white">
          {formatText(result.text)}
        </div>

        {result.sources && result.sources.length > 0 && (
          <div className="mt-8 pt-6 border-t border-slate-700">
            <h3 className="text-xl font-bold text-sky-400 mb-4">المصادر</h3>
            <ul className="space-y-3">
              {result.sources.map((source, index) => (
                <li key={index} className="bg-slate-900/40 p-3 rounded-lg hover:bg-slate-900/60 transition-colors">
                  <a
                    href={source.web.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start space-x-3 space-x-reverse text-slate-300 group"
                  >
                    <LinkIcon className="w-5 h-5 mt-1 flex-shrink-0 text-slate-500 group-hover:text-sky-400 transition-colors" />
                    <span className="group-hover:text-sky-400 transition-colors">{source.web.title || source.web.uri}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultDisplay;
