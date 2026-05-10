'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getWalkthroughs } from '@/lib/storage';
import type { Walkthrough } from '@/lib/types';

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function StatusBadge({ status }: { status: Walkthrough['status'] }) {
  if (status === 'submitted') {
    return (
      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-900/60 text-green-300 border border-green-700/40 whitespace-nowrap">
        Submitted
      </span>
    );
  }
  return (
    <span className="px-2 py-1 rounded-full text-xs font-semibold bg-amber-900/60 text-amber-300 border border-amber-700/40 whitespace-nowrap">
      Draft
    </span>
  );
}

export default function HomePage() {
  const [walkthroughs, setWalkthroughs] = useState<Walkthrough[]>([]);

  useEffect(() => {
    setWalkthroughs(getWalkthroughs());
  }, []);

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col">
      <header className="px-4 pt-12 pb-6">
        <h1 className="text-3xl font-bold text-white tracking-tight">Walkthrough</h1>
        <p className="text-slate-400 mt-1 text-sm">Property inspection tool</p>
      </header>

      <div className="px-4 mb-8">
        <Link
          href="/new"
          className="block w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-center text-lg font-semibold rounded-2xl py-5 transition-colors"
        >
          + Start New Walkthrough
        </Link>
      </div>

      <div className="flex-1 px-4">
        {walkthroughs.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <div className="text-5xl mb-4">🏠</div>
            <p className="text-base">No walkthroughs yet.</p>
            <p className="text-sm mt-1">Start one above to get going.</p>
          </div>
        ) : (
          <>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">
              Recent Walkthroughs
            </h2>
            <div className="flex flex-col gap-3">
              {walkthroughs.map((w) => {
                const href =
                  w.status === 'submitted'
                    ? `/walkthrough/${w.id}/summary`
                    : `/walkthrough/${w.id}`;
                const done = w.rooms.filter((r) => r.status !== 'pending').length;
                const total = w.rooms.length;
                return (
                  <Link
                    key={w.id}
                    href={href}
                    className="bg-slate-800/70 border border-slate-700/50 rounded-2xl p-4 flex items-start justify-between gap-3 active:bg-slate-700/70 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">{w.address}</p>
                      <p className="text-slate-400 text-sm mt-0.5">{w.inspectorName}</p>
                      <p className="text-slate-500 text-xs mt-1">{formatDate(w.date)}</p>
                      {w.status === 'draft' && (
                        <p className="text-slate-500 text-xs mt-1">
                          {done} of {total} rooms done
                        </p>
                      )}
                    </div>
                    <StatusBadge status={w.status} />
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="h-8" />
    </div>
  );
}
