import React, { useRef, useState } from 'react';
import { Printer, Download, Lock, CloudUpload, FileText } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { PaymentModal } from './PaymentModal';

export const ConstitutionPreview = ({ data, isPremium, onUnlock, onSave, isSaving }) => {
    const { title = "パートナーシップ憲法", names = ["", ""], rules = [] } = data || {};
    const contentRef = useRef(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);

    const handleExport = async () => {
        if (!isPremium) {
            setShowPaymentModal(true);
            return;
        }

        if (!contentRef.current) return;

        try {
            const canvas = await html2canvas(contentRef.current, {
                scale: 3, // Higher resolution for PDF
                backgroundColor: '#ffffff', // Clean white background for PDF
                useCORS: true,
                scrollY: -window.scrollY,
                height: contentRef.current.scrollHeight,
                windowHeight: contentRef.current.scrollHeight + 100,
                onclone: (clonedDoc) => {
                    // Ensure web fonts are rendered
                    const element = clonedDoc.getElementById('constitution-export-root');
                    if (element) {
                        element.style.fontFamily = '"Shippori Mincho", "Noto Serif JP", serif';
                    }
                }
            });

            setPreviewImage(canvas.toDataURL('image/png'));
        } catch (err) {
            console.error("Export failed:", err);
            alert("保存の準備に失敗しました。");
        }
    };

    const handleDownloadPDF = () => {
        if (!previewImage) return;

        try {
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [contentRef.current.scrollWidth, contentRef.current.scrollHeight]
            });

            const width = pdf.internal.pageSize.getWidth();
            const height = pdf.internal.pageSize.getHeight();

            pdf.addImage(previewImage, 'PNG', 0, 0, width, height);
            pdf.save('partnership-constitution.pdf');
        } catch (err) {
            console.error("PDF generation failed:", err);
            alert("PDFの保存に失敗しました。");
        }

        setPreviewImage(null);
    };

    return (
        <>
            <div
                className="flex flex-col h-full w-full bg-paper relative overflow-hidden"
            >
                {/* Header (UI Only - Not Exported) */}
                <div className="relative z-10 p-6 pb-2 border-b border-ink/10 bg-paper/80 backdrop-blur-sm shrink-0">
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-ink/60 text-xs font-bold tracking-widest uppercase">ドラフト v0.5</span>
                            <h1 className="text-2xl font-bold font-mincho text-ink mt-1">{title}</h1>
                        </div>
                        <button className="flex items-center justify-center w-8 h-8 rounded-full bg-ink/5 text-ink hover:bg-ink/10">
                            <Printer className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Content Area (Export Target) */}
                <div
                    ref={contentRef}
                    id="constitution-export-root"
                    className="flex-1 overflow-y-auto relative z-0 no-scrollbar bg-[#ffffff]"
                >
                    {/* Background Texture & Frame */}
                    <div className="absolute inset-0 pointer-events-none z-0">
                        {/* Parchment Texture */}
                        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')] mix-blend-multiply"></div>

                        {/* Gold Border Frame */}
                        <div className="absolute inset-6 border-[8px] border-double border-[#C5A059]/40 outline outline-1 outline-[#C5A059]/60 mx-4 my-4"></div>

                        {/* Corner Ornaments */}
                        <svg className="absolute top-8 left-8 w-24 h-24 text-[#C5A059]" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
                            <path d="M5,95 L5,5 L95,5" />
                            <path d="M15,95 L15,15 L95,15" opacity="0.5" />
                        </svg>
                        <svg className="absolute top-8 right-8 w-24 h-24 text-[#C5A059] transform scale-x-[-1]" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
                            <path d="M5,95 L5,5 L95,5" />
                            <path d="M15,95 L15,15 L95,15" opacity="0.5" />
                        </svg>
                        <svg className="absolute bottom-8 left-8 w-24 h-24 text-[#C5A059] transform scale-y-[-1]" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
                            <path d="M5,95 L5,5 L95,5" />
                            <path d="M15,95 L15,15 L95,15" opacity="0.5" />
                        </svg>
                        <svg className="absolute bottom-8 right-8 w-24 h-24 text-[#C5A059] transform scale-[-1]" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
                            <path d="M5,95 L5,5 L95,5" />
                            <path d="M15,95 L15,15 L95,15" opacity="0.5" />
                        </svg>
                    </div>

                    <div className="p-16 pb-32 space-y-16 relative z-10 max-w-4xl mx-auto">

                        {/* COVER PAGE */}
                        <div className="min-h-[80vh] flex flex-col items-center justify-center text-center p-12 mb-12 relative">

                            <div className="mb-12">
                                <span className="inline-block py-1 px-4 border-b border-ink/40 text-ink/60 text-sm font-serif tracking-[0.4em] uppercase">Partnership Constitution</span>
                            </div>

                            <h1 className="text-6xl md:text-7xl font-bold font-mincho text-ink mb-12 tracking-widest leading-tight whitespace-nowrap">
                                パートナーシップ<br />憲法
                            </h1>

                            <div className="w-16 h-16 my-8 border border-ink/30 rounded-full flex items-center justify-center opacity-80 bg-red-800/5">
                                <span className="font-mincho text-sm text-ink/60 font-bold tracking-widest writing-vertical-rl">愛信頼</span>
                            </div>

                            <div className="mt-16 w-full max-w-lg mx-auto grid grid-cols-2 gap-12 font-mincho">
                                <div className="text-center">
                                    <p className="text-xs text-ink/50 mb-4 h-8 flex items-end justify-center">甲</p>
                                    <p className="text-2xl text-ink border-b border-ink/30 pb-2">{names[0] || "________"}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs text-ink/50 mb-4 h-8 flex items-end justify-center">乙</p>
                                    <p className="text-2xl text-ink border-b border-ink/30 pb-2">{names[1] || "________"}</p>
                                </div>
                            </div>

                            <p className="mt-24 text-base font-mincho text-ink/60 tracking-widest">
                                {new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })} 制定
                            </p>
                        </div>

                        {/* INTRODUCTION */}
                        <section className="px-8">
                            <p className="font-mincho text-ink/90 text-lg leading-loose text-justify indent-8 tracking-wide">
                                甲及び乙は、互いの愛と尊厳を重んじ、生涯にわたるパートナーシップを築くため、ここに本憲法を制定する。本契約は法的な拘束力を超え、魂の結びつきと日々の幸福を約束するものである。
                            </p>
                        </section>

                        <div className="w-full h-px bg-gradient-to-r from-transparent via-ink/20 to-transparent my-8"></div>

                        {/* RULES BODY */}
                        {(() => {
                            const hasRules = rules && rules.length > 0;
                            const renderCategory = (catKey, catTitle, items) => {
                                if (!items || items.length === 0) return null;
                                return (
                                    <section key={catKey} className="mb-12 px-4">
                                        <div className="flex items-center gap-4 mb-6">
                                            <div className="h-px flex-1 bg-ink/20"></div>
                                            <h3 className="font-mincho font-bold text-2xl text-ink tracking-widest">
                                                {catTitle}
                                            </h3>
                                            <div className="h-px flex-1 bg-ink/20"></div>
                                        </div>
                                        <div className="space-y-8 pl-4 border-l border-ink/10 ml-4">
                                            {items.map((rule, idx) => (
                                                <div key={idx} className="relative">
                                                    <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-ink/20 border-4 border-white"></div>
                                                    <h4 className="font-mincho text-ink font-bold text-lg mb-2">{rule.title || `第${idx + 1}条`}</h4>
                                                    <p className="font-mincho text-ink/80 text-base leading-loose whitespace-pre-wrap pl-2">
                                                        {rule.content.replace(/(\d+\.\s)/g, (match, p1, offset) => {
                                                            if (offset > 0 && rule.content[offset - 1] !== '\n') {
                                                                return '\n' + p1;
                                                            }
                                                            return p1;
                                                        })}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                );
                            };

                            if (!hasRules) {
                                return (
                                    <>
                                        <section className="mb-12 px-4">
                                            <div className="flex items-center gap-4 mb-6">
                                                <div className="h-px flex-1 bg-ink/20"></div>
                                                <h3 className="font-mincho font-bold text-2xl text-ink tracking-widest">
                                                    第1章 生活と共有の精神
                                                </h3>
                                                <div className="h-px flex-1 bg-ink/20"></div>
                                            </div>
                                            <div className="space-y-6">
                                                <div>
                                                    <h4 className="font-mincho text-ink font-bold text-lg mb-2">1. 相互尊厳の原則</h4>
                                                    <p className="font-mincho text-ink text-base leading-loose">
                                                        甲及び乙は、互いの個性を最大限に尊重し、コンプレックスや欠点を含めて「愛すべき特徴」として受容するものとする。
                                                    </p>
                                                </div>
                                                <div>
                                                    <h4 className="font-mincho text-ink font-bold text-lg mb-2">2. 挨拶の励行</h4>
                                                    <p className="font-mincho text-ink text-base leading-loose">
                                                        いかなる喧嘩中であっても「おはよう」「おやすみ」「いただきます」の挨拶は、これを免除しない。
                                                    </p>
                                                </div>
                                            </div>
                                        </section>
                                        <p className="font-mincho text-ink text-sm leading-loose text-ink/60 italic mt-4 pl-4 text-center">
                                            ※ ここに、お二人の話し合いの結果（金銭、家事、余暇など）が条文として追加されていきます...
                                        </p>
                                    </>
                                );
                            }

                            const categories = {
                                money: "金銭",
                                life: "生活・家事",
                                love: "愛情表現・連絡",
                                dispute: "喧嘩・トラブル",
                                other: "その他"
                            };

                            const grouped = {};
                            rules.forEach(r => {
                                const c = r.category || 'other';
                                if (!grouped[c]) grouped[c] = [];
                                grouped[c].push(r);
                            });

                            return Object.entries(categories).map(([key, label], idx) => {
                                const isLocked = !isPremium && idx >= 2;

                                if (isLocked) {
                                    return (
                                        <section key={key} className="mb-12 px-4 relative">
                                            <div className="filter blur-md select-none pointer-events-none opacity-60">
                                                <div className="flex items-center gap-4 mb-6">
                                                    <div className="h-px flex-1 bg-ink/20"></div>
                                                    <h3 className="font-mincho font-bold text-2xl text-ink tracking-widest">
                                                        第{idx + 1}章 {label}
                                                    </h3>
                                                    <div className="h-px flex-1 bg-ink/20"></div>
                                                </div>
                                                <div className="space-y-6">
                                                    {[1, 2].map((i) => (
                                                        <div key={i}>
                                                            <h4 className="font-mincho text-ink font-bold text-lg mb-2">第{i}条 （非公開）</h4>
                                                            <p className="font-mincho text-ink text-base leading-loose">
                                                                この条文は有料会員限定で表示されます。
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </section>
                                    );
                                }

                                return renderCategory(key, `第${idx + 1}章 ${label}`, grouped[key]);
                            });

                        })()}

                        {/* General Provisions & Lock Overlay */}
                        {!isPremium ? (
                            <div className="relative my-12">
                                <div className="filter blur-sm select-none pointer-events-none opacity-50 px-4">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="h-px flex-1 bg-ink/20"></div>
                                        <h3 className="font-mincho font-bold text-2xl text-ink tracking-widest">
                                            第6章 一般条項
                                        </h3>
                                        <div className="h-px flex-1 bg-ink/20"></div>
                                    </div>
                                    <div className="space-y-6">
                                        <div>
                                            <h4 className="font-mincho text-ink font-bold text-lg mb-2">1. 誠実協議義務</h4>
                                            <p className="font-mincho text-ink text-base leading-loose">
                                                [Paid Content Hidden]
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="absolute inset-x-0 -top-12 bottom-0 z-20 flex flex-col items-center justify-center bg-gradient-to-b from-transparent to-white/90 pt-12">
                                    <div className="bg-white/95 backdrop-blur-md p-8 rounded-xl shadow-2xl border border-[#C5A059]/30 text-center max-w-sm mx-auto">
                                        <h3 className="font-mincho font-bold text-xl text-ink mb-3">正式版をアンロック</h3>
                                        <p className="text-sm text-ink/70 mb-6 font-mincho leading-relaxed">
                                            高解像度PDFの作成・全ての条文・電子署名<br />
                                            より美しいレイアウト機能をご利用いただけます。
                                        </p>
                                        <button
                                            onClick={() => setShowPaymentModal(true)}
                                            className="bg-ink text-white px-8 py-3 rounded-full text-sm font-bold shadow-lg hover:bg-slate-800 transition-transform hover:scale-105 tracking-wider"
                                        >
                                            プレミアムに登録 (¥500)
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <section className="mb-12 px-4">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="h-px flex-1 bg-ink/20"></div>
                                    <h3 className="font-mincho font-bold text-2xl text-ink tracking-widest">
                                        第6章 一般条項
                                    </h3>
                                    <div className="h-px flex-1 bg-ink/20"></div>
                                </div>
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="font-mincho text-ink font-bold text-lg mb-2">1. 誠実協議義務</h4>
                                        <p className="font-mincho text-ink text-base leading-loose whitespace-pre-wrap">
                                            本憲法に定めのない事項又は本憲法の解釈に疑義が生じたときは、甲及び乙は、愛と信頼に基づき、誠意をもって協議し、これを円満に解決するものとする。
                                        </p>
                                    </div>
                                    <div>
                                        <h4 className="font-mincho text-ink font-bold text-lg mb-2">2. 準拠法</h4>
                                        <p className="font-mincho text-ink text-base leading-loose whitespace-pre-wrap">
                                            本憲法の成立、効力、履行及び解釈に関しては、日本法を参酌しつつ、二人の間の「思いやり」と「ユーモア」を最優先の法規範（Supreme Law）とする。
                                        </p>
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* Final Seal / Signatures */}
                        <div className="pt-24 mt-24 border-t border-ink/10 flex justify-between gap-16 text-ink px-12 pb-12">
                            <div className="flex-1 relative">
                                <p className="text-sm mb-12 font-mincho opacity-60 tracking-widest">署名（甲）</p>
                                <div className="h-16 border-b border-ink/80 flex items-end pb-2 font-mincho text-3xl">{names[0] || ''}</div>
                                {names[0] && (
                                    <div className="absolute top-10 right-4 w-12 h-12 rounded-full border-2 border-red-700/60 flex items-center justify-center opacity-80 transform rotate-12 mix-blend-multiply">
                                        <span className="text-red-700/80 text-[10px] font-serif font-bold">印</span>
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 relative">
                                <p className="text-sm mb-12 font-mincho opacity-60 tracking-widest">署名（乙）</p>
                                <div className="h-16 border-b border-ink/80 flex items-end pb-2 font-mincho text-3xl">{names[1] || ''}</div>
                                {names[1] && (
                                    <div className="absolute top-10 right-4 w-12 h-12 rounded-full border-2 border-red-700/60 flex items-center justify-center opacity-80 transform -rotate-6 mix-blend-multiply">
                                        <span className="text-red-700/80 text-[10px] font-serif font-bold">印</span>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>

                {/* Floating Action Button - Kept Outside Capture Area */}
                <div className="absolute bottom-6 right-6 z-20 flex flex-col gap-3 items-end">
                    {/* ... buttons ... */}
                    {isPremium && (
                        <button
                            onClick={onSave}
                            disabled={isSaving}
                            className="bg-indigo-600 text-white rounded-full px-5 py-3 shadow-xl flex items-center gap-2 hover:opacity-90 transition-transform hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <CloudUpload className="w-5 h-5" />
                            <span className="font-medium text-sm">{isSaving ? '保存中...' : '条文を保存'}</span>
                        </button>
                    )}

                    <button
                        onClick={handleExport}
                        className={`${isPremium ? 'bg-ink' : 'bg-slate-600'} text-paper rounded-full px-5 py-3 shadow-xl flex items-center gap-2 hover:opacity-90 transition-transform hover:scale-105 active:scale-95 cursor-pointer`}
                    >
                        {isPremium ? <FileText className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                        <span className="font-medium text-sm">{isPremium ? 'PDFで保存' : '保存 (要解除)'}</span>
                    </button>
                </div>
            </div>

            {/* Preview Modal */}
            {previewImage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full max-h-[85vh] flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="font-bold text-gray-800">PDFプレビュー</h3>
                            <button onClick={() => setPreviewImage(null)} className="text-gray-400 hover:text-gray-600">
                                ✕
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex items-center justify-center">
                            <img src={previewImage} alt="Preview" className="max-w-full rounded shadow-sm border border-gray-200" />
                        </div>
                        <div className="p-4 border-t border-gray-100 flex gap-3">
                            <button
                                onClick={() => setPreviewImage(null)}
                                className="flex-1 px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                キャンセル
                            </button>
                            <button
                                onClick={handleDownloadPDF}
                                className="flex-1 px-4 py-2 rounded-lg text-sm font-bold text-white bg-ink hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                            >
                                <FileText className="w-4 h-4" />
                                PDFを保存
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Modal */}
            {showPaymentModal && (
                <PaymentModal
                    onClose={() => setShowPaymentModal(false)}
                    onComplete={onUnlock}
                />
            )}
        </>
    );
};
