
import React, { useState, useCallback, useRef } from 'react';
import { analyzeUrl, speakSentence } from './geminiService';
import { WebContent } from './types';
import ParagraphCard from './components/ParagraphCard';

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<WebContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setLoading(true);
    setError(null);
    setContent(null);

    try {
      const result = await analyzeUrl(url);
      setContent(result);
    } catch (err: any) {
      console.error(err);
      setError('無法分析該網址。請確保它是一個有效的文章連結且可公開存取。');
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = useCallback(async (text: string) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }
    
    try {
      await speakSentence(text, audioContextRef.current);
    } catch (err) {
      console.error('播放語音錯誤:', err);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <i className="fa-solid fa-language text-xl"></i>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">網頁語文助手</h1>
          </div>
          
          <form onSubmit={handleAnalyze} className="flex-1 w-full max-w-xl flex gap-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fa-solid fa-link text-slate-400"></i>
              </div>
              <input
                type="url"
                required
                placeholder="請輸入網址 (例如：https://example.com/news)"
                className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-full text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-2 rounded-full font-medium text-sm transition-all flex items-center gap-2 ${
                loading 
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg'
              }`}
            >
              {loading ? (
                <>
                  <i className="fa-solid fa-circle-notch animate-spin"></i>
                  分析中...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-wand-magic-sparkles"></i>
                  開始分析
                </>
              )}
            </button>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        {!content && !loading && !error && (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-600">
              <i className="fa-solid fa-newspaper text-3xl"></i>
            </div>
            <h2 className="text-2xl font-semibold text-slate-800 mb-2">準備好開始了嗎？</h2>
            <p className="text-slate-500 max-w-md mx-auto">
              在上方貼上網址，我們將為您提取內容、提供逐句繁體中文翻譯，並讓您逐句聆聽英文發音。
            </p>
          </div>
        )}

        {loading && (
          <div className="space-y-6">
            <div className="h-10 bg-slate-200 rounded-lg w-3/4 animate-pulse"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
                  <div className="h-4 bg-slate-100 rounded w-full animate-pulse"></div>
                  <div className="h-4 bg-slate-100 rounded w-5/6 animate-pulse"></div>
                  <div className="h-4 bg-slate-100 rounded w-4/6 animate-pulse"></div>
                  <div className="pt-4 flex gap-2">
                    <div className="h-8 bg-slate-200 rounded-full w-24 animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3 text-red-700">
            <i className="fa-solid fa-circle-exclamation mt-1"></i>
            <p>{error}</p>
          </div>
        )}

        {content && (
          <div className="space-y-8 animate-fade-in">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900 leading-tight mb-4">
                {content.title}
              </h2>
              {content.sources.length > 0 && (
                <div className="flex flex-wrap gap-2 text-sm text-slate-500">
                  <span className="font-semibold">參考來源：</span>
                  {content.sources.map((src, idx) => (
                    <a
                      key={idx}
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:underline flex items-center gap-1"
                    >
                      {src.title} <i className="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-6">
              {content.paragraphs.map((paragraph) => (
                <ParagraphCard
                  key={paragraph.id}
                  paragraph={paragraph}
                  onSpeak={handleSpeak}
                />
              ))}
            </div>
            
            <footer className="pt-12 pb-8 text-center text-slate-400 text-sm">
              <p>© {new Date().getFullYear()} 網頁語文助手. Powered by Gemini.</p>
            </footer>
          </div>
        )}
      </main>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;
