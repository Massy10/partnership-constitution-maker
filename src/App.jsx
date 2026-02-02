import React, { useState, useEffect } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { ConstitutionPreview } from './components/ConstitutionPreview';
import { SummaryView } from './components/SummaryView';
import { TopScreen } from './components/TopScreen';
import { ProcessScreen } from './components/ProcessScreen';
import { ArrowLeft, HelpCircle, Lock } from 'lucide-react';
import { supabase } from './services/supabase';

function App() {
  // Load initial state from localStorage if available
  const [activeView, setActiveView] = useState(() => localStorage.getItem('activeView') || 'home');
  const [constitutionData, setConstitutionData] = useState(() => {
    const saved = localStorage.getItem('constitutionData');
    return saved ? JSON.parse(saved) : {
      title: "パートナーシップ憲法",
      names: ["", ""],
      rules: []
    };
  });
  const [isPremium, setIsPremium] = useState(() => localStorage.getItem('isPremium') === 'true');
  const [isSaving, setIsSaving] = useState(false);

  // Chat Persistence
  const [chatHistory, setChatHistory] = useState(() => {
    const saved = localStorage.getItem('chatHistory');
    return saved ? JSON.parse(saved) : [];
  });
  const [dbId, setDbId] = useState(() => localStorage.getItem('dbId') || null); // To track Supabase record ID

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('activeView', activeView);
  }, [activeView]);

  useEffect(() => {
    localStorage.setItem('constitutionData', JSON.stringify(constitutionData));
    localStorage.setItem('isPremium', isPremium); // Restore persistence
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
    if (dbId) localStorage.setItem('dbId', dbId);

    // Auto-save to Supabase for Premium users
    if (isPremium) {
      const timer = setTimeout(() => {
        handleSaveToCloud(constitutionData, chatHistory);
      }, 2000); // 2 second debounce

      return () => clearTimeout(timer);
    }
  }, [constitutionData, isPremium]);

  const handleSaveToCloud = async (dataToSave = constitutionData, historyToSave = chatHistory) => {
    setIsSaving(true);
    try {
      const payload = {
        title: dataToSave.title,
        names: dataToSave.names,
        rules: dataToSave.rules,
        chat_history: historyToSave
      };

      let query = supabase.from('constitutions');

      if (dbId) {
        // Update existing record
        query = query.update(payload).eq('id', dbId);
      } else {
        // Insert new record
        query = query.insert([payload]);
      }

      const { data, error } = await query.select();

      if (error) throw error;

      console.log('Saved data:', data);

      // If inserted new, save the ID
      if (data && data[0] && !dbId) {
        setDbId(data[0].id);
        localStorage.setItem('dbId', data[0].id);
      }

      return true;
    } catch (error) {
      console.error('Error saving constitution:', error);
      // alert('保存に失敗しました。'); // Suppress alert for auto-save to avoid annoyance
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleUnlockPremium = async () => {
    // 1. Save to Supabase
    const success = await handleSaveToCloud();

    // 2. If successful, unlock premium features
    if (success) {
      setIsPremium(true);
      alert('プレミアム機能が有効になりました！\\nデータがクラウドに保存されました。');
    }
  };

  const handleStartProcess = () => {
    setActiveView('process');
  };

  const handleStartInterview = () => {
    setActiveView('interview');
  };

  const handleBackToHome = () => {
    setActiveView('home');
  };

  // Manual save for button (if needed, though auto-save on pay covers requirement)
  const handleManualSave = () => {
    if (confirm('現在の内容をクラウドに上書き保存しますか？')) {
      handleSaveToCloud();
    }
  };

  const handleResetSession = () => {
    if (confirm('現在の内容をリセットして、最初からインタビューをやり直しますか？\n（保存されていない内容は失われます）')) {
      // 1. Reset State
      setConstitutionData({
        title: "パートナーシップ憲法",
        names: ["", ""],
        rules: []
      });
      setChatHistory([]);
      setDbId(null);
      setIsPremium(false); // Optional: Reset premium status? Maybe keep it if they paid? 
      // Actually, if they paid, they might want to create a NEW one. 
      // Let's keep isPremium as is for now if it's device based, or maybe reset if the logic demands "Fresh Start".
      // User request said "Reset summary and constitution", implies fresh start. 
      // I'll keep premium if it's a "User" property, but here it's simple local state. 
      // Let's NOT reset premium for now to be nice, or maybe we should? 
      // The prompt says "reset summary and constitution". 

      // 2. Clear Local Storage (relevant parts)
      localStorage.removeItem('constitutionData');
      localStorage.removeItem('chatHistory');
      localStorage.removeItem('dbId');
      // localStorage.removeItem('isPremium'); // Decided to keep premium status for the user's session convenience
    }
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col font-display overflow-hidden bg-background-dark text-white relative">

      {/* Global Background Effects - Seamless across all screens */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Stardust overlay */}
        <div className="absolute inset-0 bg-stardust opacity-30 bg-repeat bg-[length:200px_200px]"></div>

        {/* Global Glowing Blobs */}
        <div className="absolute -top-[10%] -left-[10%] w-[80vw] h-[80vw] rounded-full bg-glow-indigo/20 blur-[80px] animate-pulse-slow"></div>
        <div className="absolute bottom-[10%] -right-[10%] w-[70vw] h-[70vw] rounded-full bg-glow-purple/20 blur-[80px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-[40%] left-[30%] w-[40vw] h-[40vw] rounded-full bg-primary/10 blur-[100px] animate-pulse-slow" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Global Styles for Animations */}
      <style>{`
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }
        .animate-pulse-slow {
          animation: pulse-glow 8s infinite ease-in-out;
        }
      `}</style>


      {/* Home Screen Layer */}
      <div className={`absolute inset-0 z-50 transition-transform duration-500 ease-in-out ${activeView === 'home' ? 'translate-x-0' : '-translate-x-full'}`}>
        <TopScreen onStart={handleStartProcess} />
      </div>

      {/* Process Screen Layer */}
      <div className={`absolute inset-0 z-40 transition-transform duration-500 ease-in-out ${activeView === 'process' ? 'translate-x-0' : (activeView === 'home' ? 'translate-x-full' : '-translate-x-full')}`}>
        <ProcessScreen onBack={handleBackToHome} onComplete={handleStartInterview} />
      </div>

      {/* Main App Header - Hidden on Home & Process */}
      <header className={`flex-none bg-background-dark border-b border-white/10 pt-safe-top transition-all duration-300 ${activeView === 'home' || activeView === 'process' ? '-translate-y-full opacity-0 absolute top-0 w-full z-0' : 'translate-y-0 opacity-100 relative z-30'}`}>
        <div className="flex items-center p-4 pb-2 justify-between">
          <button
            onClick={handleBackToHome}
            className="text-white/70 hover:text-white transition-colors flex w-10 h-10 items-center justify-center rounded-full active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>

          <h2 className="text-white text-lg font-bold font-serif leading-tight tracking-wide text-center">
            {activeView === 'interview' ? 'インタビュー進行中' : 'パートナーシップ憲法 (ドラフト)'}
          </h2>

          <button className="flex w-10 h-10 items-center justify-center text-secondary hover:text-primary transition-colors rounded-full active:bg-white/10">
            <HelpCircle className="w-6 h-6" />
          </button>
        </div>

        {/* Toggle Switch */}
        <div className="px-4 pb-3 pt-1">
          <div className="flex h-10 w-full items-center justify-center rounded-lg bg-[#1e293b] p-1 relative">
            <label
              onClick={() => setActiveView('interview')}
              className={`relative z-10 flex cursor-pointer h-full flex-1 items-center justify-center overflow-hidden rounded-md px-1 transition-all 
               ${activeView === 'interview' ? 'bg-[#334155] text-white shadow-sm' : 'text-slate-400'}`}
            >
              <span className="text-xs font-medium leading-normal">インタビュー</span>
            </label>

            <label
              onClick={() => {
                if (isPremium) {
                  setActiveView('summary');
                } else {
                  alert('サマリー機能はプレミアム会員限定です。\\n右の「憲法全文」から解除できます。');
                }
              }}
              className={`relative z-10 flex cursor-pointer h-full flex-1 items-center justify-center overflow-hidden rounded-md px-1 transition-all 
               ${activeView === 'summary' ? 'bg-paper text-background-dark shadow-sm' : 'text-slate-400'}`}
            >
              <span className="flex items-center gap-1">
                {!isPremium && <Lock className="w-3 h-3" />}
                <span className="text-xs font-medium leading-normal">サマリー</span>
              </span>
            </label>

            <label
              onClick={() => setActiveView('contract')}
              className={`relative z-10 flex cursor-pointer h-full flex-1 items-center justify-center overflow-hidden rounded-md px-1 transition-all 
               ${activeView === 'contract' ? 'bg-amber-100 text-amber-900 shadow-sm' : 'text-slate-400'}`}
            >
              <span className="text-xs font-medium leading-normal">憲法全文</span>
            </label>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative w-full overflow-hidden flex flex-col">
        <div className={`flex flex-col h-full w-full absolute inset-0 transition-opacity duration-300 ${activeView === 'interview' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
          <ChatInterface
            onDataUpdate={setConstitutionData}
            onSwitchView={setActiveView}
            history={chatHistory}
            onUpdateHistory={setChatHistory}
            onResetSession={handleResetSession}
          />
        </div>

        <div className={`flex flex-col h-full w-full absolute inset-0 transition-opacity duration-300 ${activeView === 'summary' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
          <SummaryView
            data={constitutionData}
          />
        </div>

        <div className={`flex flex-col h-full w-full absolute inset-0 transition-opacity duration-300 ${activeView === 'contract' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
          <ConstitutionPreview
            data={constitutionData}
            isPremium={isPremium}
            onUnlock={handleUnlockPremium}
            onSave={handleManualSave}
            isSaving={isSaving}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
