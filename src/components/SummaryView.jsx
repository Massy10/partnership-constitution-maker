import React from 'react';
import { Wallet, Home, Heart, AlertTriangle, CheckCircle, Scale, PieChart, Users, Calendar, MessageCircle, Star, Shield } from 'lucide-react';

// --- Visual Components ---

const SplitBar = ({ ratioA, ratioB, names, customLabels }) => (
    <div className="w-full py-4">
        <div className="flex justify-between items-end mb-2 px-2">
            <div className="flex flex-col items-start">
                <span className="text-xs font-bold text-slate-400 mb-1">{customLabels ? customLabels[0] : names[0]}</span>
                <span className="text-3xl font-black text-indigo-500">{ratioA}<span className="text-sm text-slate-400 font-medium ml-1">%</span></span>
            </div>
            <div className="text-slate-300 font-bold italic text-xl pb-1">VS</div>
            <div className="flex flex-col items-end">
                <span className="text-xs font-bold text-slate-400 mb-1">{customLabels ? customLabels[1] : names[1]}</span>
                <span className="text-3xl font-black text-rose-500">{ratioB}<span className="text-sm text-slate-400 font-medium ml-1">%</span></span>
            </div>
        </div>
        <div className="flex w-full h-4 rounded-full overflow-hidden bg-slate-100 p-1">
            <div style={{ width: `${ratioA}%` }} className="h-full bg-indigo-400 rounded-full shadow-sm"></div>
            <div style={{ width: `${ratioB}%` }} className="h-full bg-rose-400 rounded-full shadow-sm ml-1"></div>
        </div>
    </div>
);

const RoleCard = ({ name, role, color }) => (
    <div className={`flex flex-col items-center justify-center p-4 rounded-2xl ${color.replace('text-', 'bg-').replace('500', '50')} border-2 border-slate-100 hover:border-current transition-all cursor-default w-full`}>
        <div className={`p-3 rounded-full mb-2 bg-white shadow-sm`}>
            {role === 'SHARED' ? <Users className="w-8 h-8 text-purple-500" /> : <div className="text-3xl">👑</div>}
        </div>
        <span className="text-xs font-bold opacity-60 uppercase tracking-wider mb-1">MAIN ACTOR</span>
        <span className={`text-xl font-black ${color}`}>{role === 'SHARED' ? '二人で' : name}</span>
    </div>
);

const BigStat = ({ label, value, unit }) => (
    <div className="flex flex-col items-center justify-center py-2">
        <div className="bg-amber-100 text-amber-600 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase mb-2">
            {label}
        </div>
        <div className="text-4xl font-black text-slate-700 tracking-tight">
            {value}<span className="text-lg text-slate-400 font-bold ml-1">{unit}</span>
        </div>
    </div>
);

const KeywordCard = ({ icon: Icon, mainText, subText, color }) => (
    <div className="flex flex-col items-center justify-center text-center p-2">
        <div className={`p-4 rounded-full ${color.bg} ${color.color} mb-3 bg-opacity-20`}>
            <Icon className="w-8 h-8" />
        </div>
        <h4 className="font-bold text-slate-700 text-lg leading-tight mb-1">{mainText}</h4>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{subText}</p>
    </div>
);

export const SummaryView = ({ data }) => {
    const { names = ["甲", "乙"], rules = [] } = data || {};

    // Use heuristic to extract "Visual Data" from the formal text
    // Use heuristic to extract "Visual Data" from the formal text
    const analyzeRule = (rule, category) => {
        const content = rule.content;

        // 1. Check for API-provided visual data (Highest Priority)
        if (rule.visual) {
            if (rule.visual.type === 'ratio') {
                return {
                    type: 'RATIO',
                    ratioA: rule.visual.args.left,
                    ratioB: rule.visual.args.right,
                    // Use visual labels if available, otherwise fallback to names
                    customLabels: [rule.visual.args.leftLabel, rule.visual.args.rightLabel]
                };
            }
            if (rule.visual.type === 'role') {
                const targetName = rule.visual.args.target;
                const isShared = targetName === 'both' || targetName === '二人' || targetName === 'shared';

                return {
                    type: 'ROLE',
                    target: isShared ? 'SHARED' : targetName,
                    role: isShared ? 'SHARED' : 'MAIN',
                    // Assign colors based on index if name matches, otherwise random/default
                    color: isShared
                        ? 'text-purple-500'
                        : (names[0] && targetName.includes(names[0]) ? 'text-indigo-500' : 'text-rose-500')
                };
            }
        }

        // --- FALLBACK LOGIC (Legacy text parsing) ---

        // 1. Money Ratios
        if (category === 'money') {
            if (content.match(/6[割|0%].*4[割|0%]/)) return { type: 'RATIO', ratioA: 60, ratioB: 40 };
            if (content.match(/7[割|0%].*3[割|0%]/)) return { type: 'RATIO', ratioA: 70, ratioB: 30 };
            if (content.match(/8[割|0%].*2[割|0%]/)) return { type: 'RATIO', ratioA: 80, ratioB: 20 };
            if (content.match(/折半|割り勘|5[割|0%]/)) return { type: 'RATIO', ratioA: 50, ratioB: 50 };
            if (content.match(/全額.*(甲|夫|旦那|彼氏)/)) return { type: 'RATIO', ratioA: 100, ratioB: 0 };
            if (content.match(/全額.*(乙|妻|嫁|彼女)/)) return { type: 'RATIO', ratioA: 0, ratioB: 100 };

            const amountMatch = content.match(/(\d+(?:,\d+)?(?:万)?)(円)/);
            if (amountMatch) return { type: 'AMOUNT', value: amountMatch[1], unit: amountMatch[2] };
        }

        // 2. Housework Roles
        if (category === 'life') {
            if (names[0] && content.includes(names[0]) && !content.includes(names[1])) return { type: 'ROLE', target: names[0], role: 'MAIN', color: 'text-indigo-500' };
            if (names[1] && content.includes(names[1]) && !content.includes(names[0])) return { type: 'ROLE', target: names[1], role: 'MAIN', color: 'text-rose-500' };
            if (content.match(/分担|二人|交代|協力/)) return { type: 'ROLE', target: 'SHARED', role: 'SHARED', color: 'text-purple-500' };
        }

        // 3. Keywords / Abstract
        let icon = Star;
        let subText = "RULE";

        if (content.includes("デート") || content.includes("記念日")) { icon = Calendar; subText = "DATE & EVENT"; }
        else if (content.includes("話し合い") || content.includes("報告")) { icon = MessageCircle; subText = "COMMUNICATION"; }
        else if (content.includes("喧嘩") || content.includes("仲直り")) { icon = Shield; subText = "PEACE TREATY"; }
        else if (content.includes("家事") || content.includes("掃除")) { icon = Home; subText = "HOUSEWORK"; }
        else if (content.includes("金") || content.includes("貯金")) { icon = Wallet; subText = "FINANCE"; }

        // Use summary from API if available, otherwise use simplified content
        let simplified = rule.summary || content;

        if (!rule.summary) {
            simplified = content
                .replace(new RegExp(`${names[0] || '甲'}及び${names[1] || '乙'}は、`, 'g'), '')
                .replace(/するものとする。/g, '')
                .replace(/義務を負う。/g, '')
                .replace(/原則として/g, '')
                .replace(/については/g, 'は')
                .replace(/・/g, '\n');

            // Cut if too long
            if (simplified.length > 25) simplified = simplified.substring(0, 25) + '...';
        }

        return { type: 'KEYWORD', icon, mainText: simplified, subText };
    };

    // Helper to filter rules by category
    const getRulesByCategory = (cat) => rules.filter(r => r.category === cat);

    const categories = [
        {
            id: 'money',
            label: 'MONEY',
            color: 'text-emerald-500',
            bg: 'bg-emerald-50',
            border: 'border-emerald-200'
        },
        {
            id: 'life',
            label: 'LIFE',
            color: 'text-orange-500',
            bg: 'bg-orange-50',
            border: 'border-orange-200'
        },
        {
            id: 'love',
            label: 'LOVE',
            color: 'text-pink-500',
            bg: 'bg-pink-50',
            border: 'border-pink-200'
        },
        {
            id: 'dispute',
            label: 'TROUBLE',
            color: 'text-blue-500',
            bg: 'bg-blue-50',
            border: 'border-blue-200'
        }
    ];

    return (
        <div className="flex flex-col h-full w-full bg-[#f8fafc] relative font-display text-slate-800 overflow-hidden">
            {/* Header */}
            <div className="relative z-10 p-6 pb-4 bg-white/90 backdrop-blur-xl border-b border-slate-200/60 sticky top-0">
                <div className="flex items-center justify-between">
                    <div>
                        <span className="text-slate-400 text-[10px] font-black tracking-widest uppercase mb-1 block">VISUAL SUMMARY</span>
                        <h1 className="text-2xl font-black font-sans text-slate-800 leading-none tracking-tight">ふたりのルール</h1>
                    </div>
                    <div className="p-2 bg-slate-100 rounded-full">
                        <PieChart className="w-6 h-6 text-slate-400" />
                    </div>
                </div>
            </div>

            {/* Masonry-like Grid Layout */}
            <div className="flex-1 overflow-y-auto p-4 pb-32 relative z-10">
                <div className="space-y-8">
                    {categories.map((cat) => {
                        const catRules = getRulesByCategory(cat.id);
                        if (catRules.length === 0) return null;

                        return (
                            <div key={cat.id} className="relative">
                                {/* Category Label */}
                                <div className="flex items-center gap-2 mb-4">
                                    <span className={`text-xs font-black px-3 py-1.5 rounded-lg ${cat.bg} ${cat.color} tracking-widest uppercase`}>
                                        {cat.label}
                                    </span>
                                    <div className="h-px bg-slate-200 flex-1"></div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {catRules.map((rule, idx) => {
                                        const analysis = analyzeRule(rule, cat.id);
                                        const cleanTitle = rule.title.replace(/第\d+条|（|）/g, '').trim();

                                        return (
                                            <div key={idx} className={`bg-white rounded-[2rem] p-6 shadow-sm border-2 ${cat.border} hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group flex flex-col items-center justify-center min-h-[160px]`}>

                                                {/* Header (Title) - Subtle */}
                                                <div className="absolute top-4 left-0 w-full text-center px-4">
                                                    <h3 className="font-bold text-slate-400 text-xs opacity-60 uppercase tracking-wide">{cleanTitle}</h3>
                                                </div>

                                                {/* Visual Body */}
                                                <div className="w-full mt-4 flex-1 flex items-center justify-center">
                                                    {analysis.type === 'RATIO' && (
                                                        <SplitBar ratioA={analysis.ratioA} ratioB={analysis.ratioB} names={names} customLabels={analysis.customLabels} />
                                                    )}

                                                    {analysis.type === 'AMOUNT' && (
                                                        <BigStat label="Target" value={analysis.value} unit={analysis.unit} />
                                                    )}

                                                    {analysis.type === 'ROLE' && (
                                                        <RoleCard name={analysis.target} role={analysis.role} color={analysis.color} />
                                                    )}

                                                    {analysis.type === 'KEYWORD' && (
                                                        <KeywordCard icon={analysis.icon} mainText={analysis.mainText} subText={analysis.subText} color={{ bg: cat.bg, color: cat.color }} />
                                                    )}
                                                </div>

                                                {/* Pop Decoration */}
                                                <div className={`absolute -right-8 -bottom-8 w-32 h-32 rounded-full ${cat.bg} opacity-50 pointer-events-none group-hover:scale-150 transition-transform duration-500`}></div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}

                    {rules.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 opacity-40">
                            <div className="text-6xl mb-4 grayscale">🎨</div>
                            <p className="font-bold text-slate-400">No Rules Yet</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
