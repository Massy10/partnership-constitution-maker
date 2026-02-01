import React, { useState, useRef, useEffect } from 'react';
import { Send, History, User, ChevronRight, FileEdit, PlusCircle, Loader2, RotateCcw } from 'lucide-react';
import { sendMessageToGemini, startChat } from '../services/gemini';

export const ChatInterface = ({ onDataUpdate, onSwitchView, history = [], onUpdateHistory, onResetSession }) => {
    const [inputObj, setInputObj] = useState('');
    // Remove local 'messages' state, use 'history' prop
    // const [messages, setMessages] = useState([]); 
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    // Initialize Chat
    useEffect(() => {
        // Only initialize if history is empty (first load)
        if (history.length === 0) {
            startChat();
            const initialMsg = {
                id: 'init',
                sender: 'bot',
                text: `こんにちは！お二人の素晴らしい関係を形にする「パートナーシップ憲法」の作成をお手伝いします。

これからのインタビューでは、以下のテーマについて順にお伺いします。

1. 💰 **金銭**（費用分担や貯金）
2. 🏠 **生活**（家事やスケジュールの共有）
3. ❤️ **愛情**（記念日やコミュニケーション）
4. 🕊️ **トラブル**（喧嘩時のルール）

回答内容はリアルタイムで「憲法（ドラフト）」に反映されます。

まずは、憲法に記載する**お二人の呼び名**を教えていただけますか？`
            };
            onUpdateHistory([initialMsg]);
        } else {
            // If history exists, we might want to restart chat context with summary or last state?
            // For now, simple restoration is fine. 
            // Ideally send history to Gemini context if API supports it, 
            // but here we just restore UI.
            startChat(); // Reset session for now (Limitation: Context loss on reload if not passed to API)
        }
    }, []); // Run once on mount

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [history, isLoading]);

    const handleSend = async () => {
        if (!inputObj.trim() || isLoading) return;

        const userText = inputObj;
        setInputObj('');

        // 1. Add User Message
        const newUserMsg = { id: Date.now(), sender: 'user', text: userText };
        const updatedHistory = [...history, newUserMsg];
        onUpdateHistory(updatedHistory);

        setIsLoading(true);

        // 2. Call Gemini API
        const response = await sendMessageToGemini(userText);

        setIsLoading(false);

        // 3. Process Response
        if (response) {
            // Update Chat UI
            const newBotMsg = {
                id: Date.now() + 1,
                sender: 'bot',
                text: response.text,
                hasAction: !!response.data?.update
            };
            onUpdateHistory([...updatedHistory, newBotMsg]);

            // Update Constitution Data (if JSON exists)
            if (response.data?.update) {
                onDataUpdate(prev => {
                    const newData = { ...prev };

                    // Update names if provided/changed
                    if (response.data.update.names && response.data.update.names[0]) {
                        newData.names = response.data.update.names;
                    }

                    // Append or Update Sections
                    if (response.data.update.sections) {
                        const newSections = response.data.update.sections;

                        // Merge logic: Remove old sections if they are being updated (simple approach by category/title?)
                        // For now, we'll just append to the list, but in a real app we'd want to dedupe based on title or ID.
                        // We will treat the "rules" state as a list of section objects now, not strings.

                        newData.rules = [...(newData.rules || []), ...newSections];
                    }

                    return newData;
                });
            }
        }
    };

    return (
        <div className="flex flex-col h-full w-full bg-transparent relative font-display text-white overflow-hidden">


            <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24 relative z-10 no-scrollbar">
                <div className="flex justify-center my-4">
                    <div className="glass-panel px-3 py-1 rounded-full flex items-center gap-2 shadow-sm">
                        <span className="material-symbols-outlined text-[14px] text-primary">smart_toy</span>
                        <span className="text-[10px] font-bold tracking-wider text-white/90 uppercase">AI Legal Assistant</span>
                    </div>
                    {/* Reset Button */}
                    <button
                        onClick={onResetSession}
                        className="p-1.5 rounded-full text-white/30 hover:text-white/80 hover:bg-white/10 transition-colors ml-2"
                        title="最初からやり直す"
                    >
                        <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                </div>

                {history.map((msg) => (
                    <div key={msg.id} className={`flex items-end gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>

                        {msg.sender === 'bot' && (
                            <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full w-8 h-8 shrink-0 glass-panel flex items-center justify-center shadow-lg">
                                <span className="material-symbols-outlined text-[16px] text-primary">smart_toy</span>
                            </div>
                        )}

                        <div className={`flex flex-1 flex-col gap-1 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                            <span className={`text-white/40 text-[10px] font-bold tracking-wider uppercase ${msg.sender === 'user' ? 'mr-1' : 'ml-1'}`}>
                                {msg.sender === 'user' ? 'YOU' : 'AI ASSISTANT'}
                            </span>
                            <div
                                className={`font-serif-jp text-[15px] font-medium leading-relaxed rounded-2xl px-5 py-3 shadow-lg max-w-[90%] whitespace-pre-wrap
                  ${msg.sender === 'user'
                                        ? 'bg-gradient-to-br from-[#ee9d2b] to-[#d97706] text-[#221b11] rounded-br-none'
                                        : 'glass-panel text-white/90 rounded-bl-none'
                                    }`}
                            >
                                {msg.text}
                            </div>

                            {msg.sender === 'bot' && msg.hasAction && (
                                <button
                                    onClick={() => onSwitchView('contract')}
                                    className="mt-2 flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 border border-primary/20 rounded-full transition-colors group"
                                >
                                    <FileEdit className="text-primary w-3.5 h-3.5 group-hover:animate-pulse" />
                                    <span className="text-xs text-primary font-bold tracking-wide">ドラフト更新を確認</span>
                                    <ChevronRight className="text-primary/50 w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>

                        {msg.sender === 'user' && (
                            <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full w-8 h-8 shrink-0 bg-white/10 flex items-center justify-center">
                                <User className="text-white/60 w-4 h-4" />
                            </div>
                        )}
                    </div>
                ))}

                {isLoading && (
                    <div className="flex items-end gap-3">
                        <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full w-10 h-10 shrink-0 border border-white/10 bg-[#1e293b] flex items-center justify-center">
                            <History className="text-secondary w-5 h-5" />
                        </div>
                        <div className="bg-[#1e293b] rounded-2xl rounded-bl-none px-4 py-3">
                            <Loader2 className="w-5 h-5 text-secondary animate-spin" />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="flex-none p-4 absolute bottom-0 w-full z-20">
                <div className="glass-panel rounded-2xl p-2 flex items-end gap-2 shadow-2xl ring-1 ring-white/10">
                    <button className="p-3 text-white/40 hover:text-white hover:bg-white/10 rounded-xl transition-colors">
                        <PlusCircle className="w-5 h-5" />
                    </button>

                    <textarea
                        className="flex-1 bg-transparent border-0 text-white placeholder-white/30 focus:ring-0 resize-none py-3 max-h-32 font-serif-jp text-base outline-none leading-relaxed"
                        placeholder="回答を入力..."
                        rows={1}
                        value={inputObj}
                        onChange={(e) => {
                            setInputObj(e.target.value);
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                    />

                    <button
                        onClick={handleSend}
                        disabled={isLoading || !inputObj.trim()}
                        className="p-3 bg-gradient-to-r from-primary to-orange-600 text-[#221b11] rounded-xl hover:shadow-lg hover:shadow-orange-500/20 hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100 disabled:shadow-none"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};
