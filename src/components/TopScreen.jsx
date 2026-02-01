import React from 'react';

export const TopScreen = ({ onStart }) => {
    return (
        <div className="relative flex h-full w-full flex-col overflow-hidden bg-transparent text-white font-display">
            {/* Background Effects Removed (Moved to global App.jsx) */}


            {/* Content Layer */}
            <div className="relative z-10 flex h-full flex-col items-center justify-between px-6 py-8">

                {/* Top Section: Badge */}
                <div className="flex flex-col items-center gap-6 mt-8 w-full">
                    {/* Glassmorphism Badge */}
                    <div className="glass-panel px-4 py-2 rounded-full flex items-center gap-2 shadow-lg shadow-black/10">
                        <span className="material-symbols-outlined text-[16px] text-white/80">auto_awesome</span>
                        <span className="text-xs font-bold tracking-[0.15em] text-white/90">AI PARTNERSHIP CONSTITUTION</span>
                    </div>
                </div>

                {/* Middle Section: Hero Text & Visuals */}
                <div className="flex flex-col items-center text-center gap-8 max-w-md">
                    {/* Abstract Visual Anchor */}
                    <div className="relative w-24 h-24 mb-2 flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500/30 to-purple-500/30 blur-xl animate-pulse"></div>
                        {/* Using tailwind shapes instead of SVG icons for a cleaner abstract look */}
                        <div className="relative w-16 h-16 opacity-90">
                            <div className="absolute inset-0 border-2 border-white/20 rounded-full"></div>
                            <div className="absolute inset-2 border border-white/40 rounded-full"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="material-symbols-outlined text-4xl text-white/90">all_inclusive</span>
                            </div>
                        </div>
                    </div>

                    {/* Titles */}
                    <div className="space-y-6">
                        <h1 className="text-4xl md:text-5xl font-serif-jp font-black leading-tight tracking-tight text-white drop-shadow-xl">
                            パートナーシップ<br />憲法メーカー
                        </h1>
                        <p className="text-white/70 text-sm md:text-base font-normal leading-relaxed max-w-[320px] mx-auto">
                            ふたりの愛を、言葉にする。<br />
                            AIが導く、新しい関係の約束。
                        </p>
                    </div>
                </div>

                {/* Bottom Section: CTA & Footer */}
                <div className="w-full max-w-md flex flex-col gap-6 mb-8">
                    {/* Primary CTA Button */}
                    <button
                        onClick={onStart}
                        className="group relative w-full h-14 rounded-full bg-gradient-to-r from-[#ee9d2b] to-[#d97706] shadow-[0_0_25px_rgba(238,157,43,0.4)] transition-all duration-300 hover:shadow-[0_0_35px_rgba(238,157,43,0.6)] hover:scale-[1.02] flex items-center justify-center overflow-hidden"
                    >
                        {/* Shine effect */}
                        <div className="absolute inset-0 bg-white/20 translate-y-full skew-y-12 group-hover:translate-y-[-150%] transition-transform duration-700 ease-in-out"></div>
                        <span className="relative z-10 text-[#221b11] text-base font-bold tracking-wider flex items-center gap-2">
                            <span className="material-symbols-outlined text-[20px]">edit_note</span>
                            憲法を作成する
                        </span>
                    </button>

                    <p className="text-[10px] text-slate-400 mt-4 tracking-wider uppercase font-medium">
                        所要時間：約3分 ・ 無料で作成
                    </p>
                </div>

                {/* Subtle Trust Indicator */}
                <div className="flex items-center justify-center gap-2 opacity-50">
                    <span className="material-symbols-outlined text-[14px]">lock</span>
                    <span className="text-[10px] tracking-wide font-medium">プライバシー保護・安全</span>
                </div>
            </div>

            {/* In-component Styles (replacing <style> block from HTML) */}
            <style>{`
                .glass-panel {
                    background: rgba(255, 255, 255, 0.05);
                    backdrop-filter: blur(10px);
                    -webkit-backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }
                
                @keyframes pulse-glow {
                    0%, 100% { opacity: 0.6; transform: scale(1); }
                    50% { opacity: 0.8; transform: scale(1.1); }
                }
                
                .animate-pulse-slow {
                    animation: pulse-glow 8s infinite ease-in-out;
                }
            `}</style>
        </div >
    );
};
