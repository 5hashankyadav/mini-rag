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
        <div className="flex flex-col h-full bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-neutral-800 bg-neutral-900/50">
                <div className="flex items-center gap-2 mb-2">
                    <Bot className="w-6 h-6 text-emerald-400" />
                    <h2 className="text-xl font-semibold text-white">AI Assistant</h2>
                </div>
                <p className="text-neutral-400 text-sm">
                    Ask questions about the ingested content.
                </p>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Results */}
                {result ? (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Answer */}
                        <div className="prose prose-invert prose-sm max-w-none">
                            <div className="bg-neutral-800/50 p-4 rounded-lg border border-neutral-700/50">
                                <p className="whitespace-pre-wrap leading-relaxed text-neutral-200 text-base">
                                    {result.answer}
                                </p>
                            </div>
                        </div>

                        {/* Sources */}
                        {result.sources && result.sources.length > 0 && (
                            <div className="space-y-3">
                                <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                                    <Database className="w-4 h-4" /> Cited Sources
                                </h3>
                                <div className="grid gap-3">
                                    {result.sources.map((src: string, i: number) => (
                                        <div key={i} className="text-xs bg-neutral-950 p-3 rounded border border-neutral-800 text-neutral-400 font-mono">
                                            <span className="text-emerald-500 font-bold">[{i + 1}]</span> {src}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Metrics */}
                        {result.timings && (
                            <div className="flex flex-wrap gap-4 pt-4 border-t border-neutral-800 text-xs text-neutral-500 font-mono">
                                <div className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> Total: {result.timings.total}ms
                                </div>
                                {result.timings.retrieval && (
                                    <div className="flex items-center gap-1">
                                        <Search className="w-3 h-3" /> Retrieval: {result.timings.retrieval}ms
                                    </div>
                                )}
                                {result.timings.rerank && (
                                    <div className="flex items-center gap-1">
                                        <Zap className="w-3 h-3" /> Rerank: {result.timings.rerank}ms
                                    </div>
                                )}
                                {result.timings.llm && (
                                    <div className="flex items-center gap-1">
                                        <Bot className="w-3 h-3" /> LLM: {result.timings.llm}ms
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-neutral-600 space-y-4">
                        <Bot className="w-12 h-12 opacity-20" />
                        <p>Ready to answer your questions.</p>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-neutral-900 border-t border-neutral-800">
                <form onSubmit={handleQuery} className="relative">
                    <input
                        type="text"
                        className="w-full bg-neutral-950 border border-neutral-800 text-neutral-200 rounded-lg pl-4 pr-12 py-4 focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all shadow-lg"
                        placeholder="Ask a question..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={loading || !query.trim()}
                        className="absolute right-2 top-2 bottom-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:bg-neutral-800 text-white px-4 rounded-md transition-all flex items-center justify-center"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                    </button>
                </form>
            </div>
        </div>
    );
}
