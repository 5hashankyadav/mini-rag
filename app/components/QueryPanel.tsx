'use client';

import { useState } from 'react';
import { Search, Bot, Zap, Clock, Database, Loader2 } from 'lucide-react';

export default function QueryPanel() {
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null); // { answer, sources, timings }

    const handleQuery = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        setResult(null);

        try {
            const res = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            setResult(data);
        } catch (err) {
            console.error(err);
            setResult({ answer: "Error processing query. Please check logs/API keys." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full glass rounded-2xl overflow-hidden shadow-2xl relative">
            <div className="p-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                        <Bot className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white tracking-tight">AI Synthesis</h2>
                        <div className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">Abstractive Core</div>
                    </div>
                </div>
                {loading && (
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold animate-pulse">
                        THINKING...
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth">
                {result ? (
                    <div className="space-y-10 animate-fade-in">
                        {/* Answer Bubble */}
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex-shrink-0 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
                                <Bot className="w-4 h-4" />
                            </div>
                            <div className="space-y-4 max-w-3xl">
                                <div className="text-neutral-200 leading-relaxed text-lg font-light text-pretty">
                                    {result.answer.split(/(\[\d+\])/g).map((part: string, i: number) => {
                                        if (part.match(/\[\d+\]/)) {
                                            return <span key={i} className="inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold bg-blue-500/20 text-blue-400 rounded-md border border-blue-500/30 mx-0.5 cursor-help hover:bg-blue-500/40 transition-colors" title={`Source ${part.replace(/[\[\]]/g, '')}`}>{part}</span>;
                                        }
                                        return part;
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Citations Grid */}
                        {result.sources && result.sources.length > 0 && (
                            <div className="space-y-4 ml-12">
                                <h3 className="text-[10px] font-black text-neutral-600 uppercase tracking-[0.2em] flex items-center gap-3">
                                    <div className="h-[1px] w-8 bg-neutral-800"></div>
                                    Corpus References
                                </h3>
                                <div className="grid gap-3">
                                    {result.sources.map((src: string, i: number) => (
                                        <div key={i} className="group relative">
                                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 rounded-xl transition-opacity"></div>
                                            <div className="relative p-4 rounded-xl border border-white/5 bg-black/20 text-[13px] text-neutral-400 leading-relaxed font-mono hover:border-blue-500/20 transition-all">
                                                <span className="text-blue-500 font-black mr-2">[{i + 1}]</span>
                                                {src.length > 250 ? `${src.substring(0, 250)}...` : src}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Metrics Bar */}
                        {result.timings && (
                            <div className="ml-12 flex flex-wrap gap-x-6 gap-y-3 pt-6 border-t border-white/5 text-[10px] font-bold text-neutral-500 uppercase tracking-widest">
                                <div className="flex items-center gap-2">
                                    <Clock className="w-3 h-3 text-blue-500" /> TOTAL: <span className="text-neutral-300 italic">{result.timings.total}MS</span>
                                </div>
                                {result.timings.retrieval && (
                                    <div className="flex items-center gap-2">
                                        <div className="w-1 h-1 rounded-full bg-neutral-800"></div>
                                        RETRIEVAL: <span className="text-neutral-300 italic">{result.timings.retrieval}MS</span>
                                    </div>
                                )}
                                {result.timings.llm && (
                                    <div className="flex items-center gap-2">
                                        <div className="w-1 h-1 rounded-full bg-neutral-800"></div>
                                        LLM: <span className="text-neutral-300 italic">{result.timings.llm}MS</span>
                                    </div>
                                )}
                                {result.usage && (
                                    <div className="flex items-center gap-2 text-emerald-500/70">
                                        <Zap className="w-3 h-3" /> TOKENS: {result.usage.totalTokens}
                                        <div className="h-3 w-[1px] bg-neutral-800 mx-1"></div>
                                        COST: <span className="text-emerald-400 underline decoration-emerald-500/20 underline-offset-4">${result.estimatedCost}</span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-neutral-700 space-y-6 animate-pulse">
                        <div className="w-20 h-20 rounded-3xl bg-neutral-900 flex items-center justify-center border border-white/5">
                            <Bot className="w-10 h-10 opacity-30" />
                        </div>
                        <div className="text-center space-y-1">
                            <p className="font-bold uppercase tracking-widest text-[11px]">System Ready</p>
                            <p className="text-neutral-500 text-sm italic">Waiting for input...</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Bar */}
            <div className="p-6 bg-black/40 border-t border-white/5">
                <form onSubmit={handleQuery} className="group/input relative flex items-center">
                    <div className="absolute left-4 z-10 text-neutral-600 transition-colors group-focus-within/input:text-blue-500">
                        <Search className="w-4 h-4" />
                    </div>
                    <input
                        type="text"
                        className="w-full bg-white/5 border border-white/5 text-neutral-200 rounded-2xl pl-12 pr-28 py-5 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/30 focus:bg-white/10 outline-none transition-all shadow-2xl placeholder:text-neutral-700"
                        placeholder="Ask anything about the referenced information..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        disabled={loading}
                    />
                    <div className="absolute right-2 flex items-center gap-2">
                        <button
                            type="submit"
                            disabled={loading || !query.trim()}
                            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-20 disabled:grayscale disabled:cursor-not-allowed text-white px-5 py-3 rounded-xl font-bold transition-all flex items-center justify-center shadow-lg shadow-blue-900/20 active:scale-95"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>SEND</span>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
