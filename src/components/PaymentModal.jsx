import React, { useState } from 'react';
import { X, CreditCard, Heart, Sparkles, Loader2, CheckCircle } from 'lucide-react';

export const PaymentModal = ({ onClose, onComplete }) => {
    const [step, setStep] = useState('input'); // 'input' | 'processing' | 'success'
    const [cardData, setCardData] = useState({
        number: '',
        expiry: '',
        cvc: '',
        name: ''
    });

    const handleProcess = async () => {
        setStep('processing');
        // Simulate API call
        await new Promise(r => setTimeout(r, 2000));
        setStep('success');
        // Close automatically after success
        setTimeout(() => {
            onComplete();
            onClose();
        }, 1500);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="glass-panel w-full max-w-sm overflow-hidden shadow-2xl relative bg-[#0f172a]/90 border border-white/10">

                {/* Close Button */}
                {step === 'input' && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors z-10"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}

                {step === 'input' && (
                    <div>
                        {/* Header Image / Gradient */}
                        <div className="bg-gradient-to-b from-white/5 to-transparent p-6 pt-10 text-center relative overflow-hidden">
                            <Sparkles className="absolute top-4 left-6 w-5 h-5 text-primary opacity-60 animate-pulse" />
                            <Sparkles className="absolute bottom-4 right-6 w-3 h-3 text-primary opacity-40 animate-bounce" />

                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 border border-white/10 shadow-lg shadow-black/20 mb-4 ring-1 ring-white/10">
                                <Heart className="w-7 h-7 fill-primary text-primary" />
                            </div>
                            <h3 className="text-xl font-bold text-white font-serif-jp tracking-wide">プレミアムプラン</h3>
                            <p className="text-xs text-white/60 font-medium mt-1 tracking-wide">二人の約束を、ずっと大切に。</p>
                        </div>

                        <div className="p-6 pt-2">
                            <div className="space-y-5">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-bold text-white/40 mb-1.5 pl-1 uppercase tracking-wider">Card Number</label>
                                        <div className="relative">
                                            <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                                            <input
                                                type="text"
                                                placeholder="0000 0000 0000 0000"
                                                className="w-full glass-input rounded-xl pl-10 pr-3 py-3 text-sm focus:ring-1 focus:ring-primary/50 focus:border-primary/50 outline-none transition-all placeholder:text-white/20 text-white font-medium"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="flex-1">
                                            <label className="block text-[10px] font-bold text-white/40 mb-1.5 pl-1 uppercase tracking-wider">Expiry</label>
                                            <input
                                                type="text"
                                                placeholder="MM / YY"
                                                className="w-full glass-input rounded-xl px-3 py-3 text-sm focus:ring-1 focus:ring-primary/50 focus:border-primary/50 outline-none transition-all placeholder:text-white/20 text-white font-medium"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-[10px] font-bold text-white/40 mb-1.5 pl-1 uppercase tracking-wider">CVC</label>
                                            <input
                                                type="text"
                                                placeholder="123"
                                                className="w-full glass-input rounded-xl px-3 py-3 text-sm focus:ring-1 focus:ring-primary/50 focus:border-primary/50 outline-none transition-all placeholder:text-white/20 text-white font-medium"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleProcess}
                                    className="w-full group relative overflow-hidden bg-gradient-to-r from-[#ee9d2b] to-[#d97706] text-[#221b11] font-bold py-3.5 rounded-xl shadow-lg shadow-orange-500/20 transform transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                                >
                                    <div className="absolute inset-0 bg-white/20 translate-y-full transition-transform duration-300 group-hover:translate-y-0"></div>
                                    <Sparkles className="w-4 h-4 text-[#221b11]" />
                                    <span className="relative z-10 tracking-wide">¥500 でアンロック</span>
                                </button>

                                <p className="text-[10px] text-center text-white/20 mt-2 font-medium">
                                    ※ これはデモです。実際の請求は発生しません。
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {step === 'processing' && (
                    <div className="p-12 flex flex-col items-center justify-center min-h-[400px]">
                        <div className="relative">
                            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full"></div>
                            <Loader2 className="w-12 h-12 text-primary animate-spin relative z-10" />
                            <Heart className="w-4 h-4 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse fill-primary" />
                        </div>
                        <p className="font-bold text-white mt-8 text-base tracking-wide">処理中...</p>
                        <p className="text-xs text-white/50 mt-2">安全に決済を行っています</p>
                    </div>
                )}

                {step === 'success' && (
                    <div className="p-12 flex flex-col items-center justify-center text-center min-h-[400px]">
                        <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-6 animate-bounce ring-1 ring-green-500/30">
                            <CheckCircle className="w-8 h-8 text-green-500" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2 font-serif-jp">Thank You!</h3>
                        <p className="text-sm text-white/60 font-medium leading-relaxed">
                            プレミアムプランへの変更が<br />完了しました！<br />
                            <span className="text-primary block mt-2">末長くお幸せに ✨</span>
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

