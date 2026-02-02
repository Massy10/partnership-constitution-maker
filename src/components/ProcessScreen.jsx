import React from 'react';
import { ArrowLeft, BadgeCheck, MessageSquare, FileEdit, PenTool, ArrowRight } from 'lucide-react';

export const ProcessScreen = ({ onBack, onComplete }) => {
    return (
        <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-transparent text-white font-display transition-colors duration-300">
            {/* Centered Content Container */}
            <div className="w-full max-w-md mx-auto h-full flex flex-col relative">

                {/* Top App Bar */}
                <div className="sticky top-0 z-50 flex items-center bg-transparent backdrop-blur-md p-4 pb-2 justify-between border-b border-white/10 shrink-0">
                    <div
                        onClick={onBack}
                        className="flex size-10 shrink-0 items-center justify-center cursor-pointer hover:bg-white/10 rounded-full transition-colors"
                    >
                        <ArrowLeft className="w-6 h-6 text-white" />
                    </div>
                    <h2 className="text-white text-base font-bold leading-tight tracking-wide flex-1 text-center pr-12 font-serif-jp">
                        憲法作成プロセス
                    </h2>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col px-6 pt-6 pb-12 overflow-y-auto no-scrollbar z-10">
                    {/* Headline */}
                    <div className="mb-10 text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4">
                            <BadgeCheck className="w-3.5 h-3.5 text-primary" />
                            <span className="text-primary text-[10px] font-bold uppercase tracking-wider">AI LEGAL ASSISTANT</span>
                        </div>
                        <h1 className="text-white tracking-tight text-2xl font-bold font-serif-jp leading-relaxed drop-shadow-md">
                            3つのステップで、<br />二人の絆をカタチに。
                        </h1>
                        <p className="text-white/60 mt-3 text-sm font-medium leading-relaxed max-w-[300px] mx-auto">
                            難しい知識は必要ありません。<br />ガイドに従って進めるだけで完成します。
                        </p>
                    </div>

                    {/* Timeline/Process Cards */}
                    <div className="relative">
                        {/* Vertical Connecting Line */}
                        <div className="absolute left-[23px] top-6 bottom-12 w-[2px] bg-white/10 -z-0"></div>

                        {/* Step 1: Interview */}
                        <div className="relative z-10 grid grid-cols-[48px_1fr] gap-x-5 mb-8 group/card">
                            <div className="flex flex-col items-center">
                                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-blue shadow-lg shadow-blue-500/20 ring-4 ring-background-dark transition-transform group-hover/card:scale-105">
                                    <MessageSquare className="w-5 h-5 text-white" />
                                </div>
                            </div>
                            <div className="flex flex-col glass-panel p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-500/30 transition-all">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-blue-400 text-[10px] font-bold tracking-widest uppercase">STEP 01</span>
                                </div>
                                <h3 className="text-white text-base font-bold leading-tight mb-2 font-serif-jp">インタビュー</h3>
                                <p className="text-white/60 text-xs leading-relaxed">
                                    AIからの質問にチャット形式で答えます。二人の価値観や大切にしたいことを言葉にしましょう。
                                </p>
                            </div>
                        </div>

                        {/* Step 2: Drafting */}
                        <div className="relative z-10 grid grid-cols-[48px_1fr] gap-x-5 mb-8 group/card">
                            <div className="flex flex-col items-center">
                                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-emerald shadow-lg shadow-emerald-500/20 ring-4 ring-background-dark transition-transform group-hover/card:scale-105">
                                    <FileEdit className="w-5 h-5 text-white" />
                                </div>
                            </div>
                            <div className="flex flex-col glass-panel p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-emerald-500/30 transition-all">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-emerald-400 text-[10px] font-bold tracking-widest uppercase">STEP 02</span>
                                </div>
                                <h3 className="text-white text-base font-bold leading-tight mb-2 font-serif-jp">条文生成</h3>
                                <p className="text-white/60 text-xs leading-relaxed">
                                    回答内容をもとに、AIが条文案を自動生成します。ユーモアを交えたユニークな憲法も作れます。
                                </p>
                            </div>
                        </div>

                        {/* Step 3: Signing */}
                        <div className="relative z-10 grid grid-cols-[48px_1fr] gap-x-5 group/card">
                            <div className="flex flex-col items-center">
                                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-rose shadow-lg shadow-rose-500/20 ring-4 ring-background-dark transition-transform group-hover/card:scale-105">
                                    <PenTool className="w-5 h-5 text-white" />
                                </div>
                            </div>
                            <div className="flex flex-col glass-panel p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-rose-500/30 transition-all">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-rose-400 text-[10px] font-bold tracking-widest uppercase">STEP 03</span>
                                </div>
                                <h3 className="text-white text-base font-bold leading-tight mb-2 font-serif-jp">署名・完成</h3>
                                <p className="text-white/60 text-xs leading-relaxed">
                                    内容を確認して署名すれば、世界に一つだけのパートナーシップ憲法の完成です。
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Bottom CTA Area - Footer removed */}
                    <div className="mt-8 mb-4">
                        <button
                            onClick={onComplete}
                            className="relative w-full group overflow-hidden rounded-full bg-gradient-to-r from-[#ee9d2b] to-[#d97706] p-4 shadow-lg shadow-orange-500/20 transition-all hover:shadow-orange-500/40 active:scale-[0.98]"
                        >
                            <span className="absolute inset-0 bg-white/20 translate-y-full transition-transform duration-300 group-hover:translate-y-0"></span>
                            <div className="relative flex items-center justify-center gap-2">
                                <span className="text-[#221b11] text-base font-bold tracking-wide">憲法作成をはじめる</span>
                                <ArrowRight className="w-5 h-5 text-[#221b11]" />
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
};
