'use client';

import { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, FileType } from 'lucide-react';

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
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 flex flex-col gap-4 h-full">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-400" />
                    <h2 className="text-xl font-semibold text-white">Knowledge Base</h2>
                </div>
                <div className="flex bg-neutral-950 rounded-lg p-1 border border-neutral-800">
                    <button
                        onClick={() => setMode('text')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${mode === 'text' ? 'bg-neutral-800 text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
                    >
                        Text
                    </button>
                    <button
                        onClick={() => setMode('pdf')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${mode === 'pdf' ? 'bg-neutral-800 text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
                    >
                        PDF
                    </button>
                </div>
            </div>

            <p className="text-neutral-400 text-sm">
                {mode === 'text'
                    ? "Paste text here to add it to the RAG system."
                    : "Upload a PDF document to digest."}
            </p>

            {mode === 'text' ? (
                <textarea
                    className="flex-1 bg-neutral-950 border border-neutral-800 rounded-lg p-4 text-sm text-neutral-200 focus:ring-2 focus:ring-blue-500/50 outline-none resize-none font-mono"
                    placeholder="Paste your document text here..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
            ) : (
                <div className="flex-1 border-2 border-dashed border-neutral-800 rounded-lg flex flex-col items-center justify-center relative hover:border-blue-500/50 transition-colors bg-neutral-950/50">
                    <input
                        type="file"
                        accept="application/pdf"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                    />
                    {file ? (
                        <div className="flex flex-col items-center gap-2 text-blue-400">
                            <FileText className="w-8 h-8" />
                            <span className="text-sm font-medium">{file.name}</span>
                            <span className="text-xs text-neutral-500">{(file.size / 1024).toFixed(1)} KB</span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2 text-neutral-500">
                            <Upload className="w-8 h-8" />
                            <span className="text-sm">Click to upload PDF</span>
                        </div>
                    )}
                </div>
            )}

            <div className="flex items-center justify-between mt-2">
                <div className="text-sm">
                    {status && (
                        <span className={`flex items-center gap-2 ${status.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                            {status.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                            {status.message}
                        </span>
                    )}
                </div>

                <button
                    onClick={handleIngest}
                    disabled={loading || (mode === 'text' ? !text.trim() : !file)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-all"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    {mode === 'text' ? 'Ingest Text' : 'Ingest PDF'}
                </button>
            </div>
        </div>
    );
}
