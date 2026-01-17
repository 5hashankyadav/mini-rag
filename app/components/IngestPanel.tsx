'use client';

import { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, Database, Zap } from 'lucide-react';

export default function IngestPanel({ onIngestComplete }: { onIngestComplete: () => void }) {
    const [mode, setMode] = useState<'text' | 'pdf'>('text');
    const [text, setText] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    const handleIngest = async () => {
        if (mode === 'text' && !text.trim()) return;
        if (mode === 'pdf' && !file) return;

        setLoading(true);
        setStatus(null);

        try {
            let body: any;
            let headers: Record<string, string> = {};

            if (mode === 'text') {
                body = JSON.stringify({ text, filename: 'manual-entry' });
                headers['Content-Type'] = 'application/json';
            } else {
                const formData = new FormData();
                formData.append("file", file!);
                body = formData;
                // Don't set Content-Type header for FormData, browser does it with boundary
            }

            const res = await fetch('/api/ingest', {
                method: 'POST',
                headers: headers,
                body: body,
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Ingestion failed');

            setStatus({ type: 'success', message: `Successfully indexed ${data.chunks} chunks.` });
            setText('');
            setFile(null);
            // Reset file input if possible, but React state null is enough to clear our reference.
            // To clear actual input, we'd use a ref, but let's keep it simple.
            onIngestComplete();
        } catch (err: any) {
            setStatus({ type: 'error', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass rounded-2xl p-6 flex flex-col gap-6 h-full shadow-2xl relative overflow-hidden group">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full -mr-16 -mt-16 transition-all group-hover:bg-blue-500/10"></div>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                        <Database className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white tracking-tight">Source Data</h2>
                        <div className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">Knowledge Engine</div>
                    </div>
                </div>
                <div className="flex bg-neutral-800/50 rounded-lg p-1 border border-white/5">
                    <button
                        onClick={() => setMode('text')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${mode === 'text' ? 'bg-blue-500 text-white shadow-lg' : 'text-neutral-500 hover:text-neutral-300'}`}
                    >
                        TEXT
                    </button>
                    <button
                        onClick={() => setMode('pdf')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${mode === 'pdf' ? 'bg-blue-500 text-white shadow-lg' : 'text-neutral-500 hover:text-neutral-300'}`}
                    >
                        PDF
                    </button>
                </div>
            </div>

            <div className="flex-1 flex flex-col min-h-0 min-w-0">
                {mode === 'text' ? (
                    <textarea
                        className="flex-1 bg-black/40 border border-white/5 rounded-xl p-4 text-sm text-neutral-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/40 outline-none resize-none font-mono transition-all placeholder:text-neutral-700"
                        placeholder="Paste extensive document data here..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />
                ) : (
                    <div className="flex-1 border-2 border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center relative hover:border-blue-500/30 transition-all bg-black/40 hover:bg-blue-500/5 group/drop">
                        <input
                            type="file"
                            accept="application/pdf"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                        />
                        {file ? (
                            <div className="flex flex-col items-center gap-3 text-blue-400 animate-fade-in">
                                <FileText className="w-12 h-12" />
                                <div className="text-center">
                                    <span className="block text-sm font-semibold truncate max-w-[200px]">{file.name}</span>
                                    <span className="text-[10px] text-neutral-500 font-bold uppercase">{(file.size / 1024).toFixed(1)} KB</span>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-4 text-neutral-600 group-hover/drop:text-neutral-400 transition-colors">
                                <div className="w-16 h-16 rounded-full bg-neutral-900 flex items-center justify-center border border-white/5 group-hover/drop:scale-110 transition-transform">
                                    <Upload className="w-8 h-8" />
                                </div>
                                <div className="text-center">
                                    <span className="block text-sm font-semibold">Drop PDF document</span>
                                    <span className="text-xs">Supports up to 50MB</span>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="space-y-4">
                {status && (
                    <div className={`p-3 rounded-lg flex items-center gap-3 text-xs font-medium animate-fade-in ${status.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                        {status.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        {status.message}
                    </div>
                )}

                <button
                    onClick={handleIngest}
                    disabled={loading || (mode === 'text' ? !text.trim() : !file)}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed text-white px-6 py-4 rounded-xl font-bold transition-all shadow-xl shadow-blue-900/10 active:scale-[0.98]"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>PROCESSING VECTORS...</span>
                        </>
                    ) : (
                        <>
                            <Zap className="w-5 h-5" />
                            <span>INDEX CONTENT</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
