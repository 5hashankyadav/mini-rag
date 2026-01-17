'use client';

import { useState } from 'react';
import IngestPanel from './components/IngestPanel';
import QueryPanel from './components/QueryPanel';

export default function Home() {
  // We can use this state to trigger updates or show global notifications if needed
  const [lastIngest, setLastIngest] = useState<number>(Date.now());

  return (
    <main className="min-h-screen p-4 md:p-8 selection:bg-blue-500/30">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 animate-fade-in">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider mb-4">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              AI Engineer Assessment
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-neutral-200 to-neutral-500">
              Mini RAG <span className="text-blue-500 text-2xl">.</span>
            </h1>
            <p className="text-neutral-500 mt-2 max-w-lg">
              A high-performance retrieval-augmented generation engine with abstractive synthesis and deep context reranking.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm text-neutral-400">
            <div className="flex flex-col items-end">
              <span className="text-neutral-600 font-mono text-xs uppercase">Vector DB</span>
              <span className="text-neutral-200 font-semibold italic">Pinecone Cloud</span>
            </div>
            <div className="flex flex-col items-end border-l border-neutral-800 pl-6">
              <span className="text-neutral-600 font-mono text-xs uppercase">LLM Engine</span>
              <span className="text-neutral-200 font-semibold italic">Gemini 2.5 Flash</span>
            </div>
          </div>
        </header>

        {/* Main Interface Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start h-[calc(100vh-16rem)]">
          <div className="lg:col-span-4 h-full">
            <IngestPanel onIngestComplete={() => setLastIngest(Date.now())} />
          </div>

          <div className="lg:col-span-8 h-full">
            <QueryPanel />
          </div>
        </div>
      </div>
    </main>
  );
}
