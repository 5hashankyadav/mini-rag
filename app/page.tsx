'use client';

import { useState } from 'react';
import IngestPanel from './components/IngestPanel';
import QueryPanel from './components/QueryPanel';

export default function Home() {
  // We can use this state to trigger updates or show global notifications if needed
  const [lastIngest, setLastIngest] = useState<number>(Date.now());

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-4 md:p-6 lg:p-8 font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      <div className="max-w-7xl mx-auto h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Header / Intro (Mobile only or Global) */}
        <div className="lg:col-span-12 mb-4 lg:mb-0 hidden">
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Mini RAG</h1>
        </div>

        {/* Left Sidebar - Knowledge Base */}
        <div className="lg:col-span-4 h-full min-h-[500px]">
          <IngestPanel onIngestComplete={() => setLastIngest(Date.now())} />
        </div>

        {/* Right Main - Chat */}
        <div className="lg:col-span-8 h-full min-h-[600px]">
          <QueryPanel />
        </div>

      </div>
    </main>
  );
}
