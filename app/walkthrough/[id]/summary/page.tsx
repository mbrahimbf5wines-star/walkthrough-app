'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getWalkthrough, saveWalkthrough } from '@/lib/storage';
import type { Walkthrough, RoomInspection } from '@/lib/types';

const STATUS_CONFIG = {
  good: { emoji: '✅', label: 'Good', color: 'text-green-400', bg: 'bg-green-900/20', border: 'border-green-700/30' },
  needs_attention: { emoji: '⚠️', label: 'Needs Attention', color: 'text-amber-400', bg: 'bg-amber-900/20', border: 'border-amber-700/30' },
  urgent: { emoji: '🔴', label: 'Urgent', color: 'text-red-400', bg: 'bg-red-900/20', border: 'border-red-700/30' },
  na: { emoji: '⬜', label: 'N/A', color: 'text-slate-400', bg: 'bg-slate-800/40', border: 'border-slate-600/30' },
  pending: { emoji: '—', label: 'Not Set', color: 'text-slate-500', bg: 'bg-slate-800/20', border: 'border-slate-700/20' },
} as const;

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function RoomSummaryRow({ room }: { room: RoomInspection }) {
  const cfg = STATUS_CONFIG[room.status];
  return (
    <div className={`rounded-xl border ${cfg.border} ${cfg.bg} p-3`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-white text-sm">
            {room.id === 'other' && room.customLabel ? room.customLabel : room.label}
          </p>
          {room.notes && (
            <p className="text-slate-400 text-xs mt-1">{room.notes}</p>
          )}
          {room.photos.length > 0 && (
            <p className="text-slate-500 text-xs mt-1">📷 {room.photos.length} photo{room.photos.length !== 1 ? 's' : ''}</p>
          )}
        </div>
        <span className={`text-sm flex-shrink-0 ${cfg.color}`}>
          {cfg.emoji} <span className="text-xs">{cfg.label}</span>
        </span>
      </div>
    </div>
  );
}

export default function SummaryPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [walkthrough, setWalkthrough] = useState<Walkthrough | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const w = getWalkthrough(id);
    if (!w) {
      router.replace('/');
      return;
    }
    setWalkthrough(w);
    setLoading(false);
    if (w.status === 'submitted') setSubmitted(true);
  }, [id, router]);

  const handleSaveDraft = () => {
    if (!walkthrough) return;
    saveWalkthrough({ ...walkthrough, status: 'draft' });
    router.push('/');
  };

  const handleSubmit = async () => {
    if (!walkthrough) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(walkthrough),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to submit');
      }

      const updated: Walkthrough = {
        ...walkthrough,
        status: 'submitted',
        submittedAt: new Date().toISOString(),
      };
      saveWalkthrough(updated);
      setWalkthrough(updated);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !walkthrough) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  const issueRooms = walkthrough.rooms.filter(
    (r) => r.status === 'urgent' || r.status === 'needs_attention'
  );
  const otherRooms = walkthrough.rooms.filter(
    (r) => r.status !== 'urgent' && r.status !== 'needs_attention'
  );

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 pt-10 pb-4">
        {!submitted && (
          <Link
            href={`/walkthrough/${id}`}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors text-xl flex-shrink-0"
          >
            ←
          </Link>
        )}
        {submitted && (
          <Link
            href="/"
            className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors text-xl flex-shrink-0"
          >
            ←
          </Link>
        )}
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-bold text-white">
            {submitted ? 'Report Submitted' : 'Review & Submit'}
          </h1>
          <p className="text-slate-400 text-xs">Step 3 of 3 — Summary</p>
        </div>
      </header>

      <div className="flex-1 px-4 flex flex-col gap-4 pb-4">
        {/* Submitted banner */}
        {submitted && (
          <div className="bg-green-900/30 border border-green-700/50 rounded-2xl px-4 py-4 text-center">
            <div className="text-3xl mb-2">✅</div>
            <p className="text-green-300 font-semibold">Report submitted successfully!</p>
            <p className="text-green-400/70 text-xs mt-1">Email sent to mbrahim.bf5wines@gmail.com</p>
          </div>
        )}

        {/* Info card */}
        <div className="bg-slate-800/60 border border-slate-700/40 rounded-2xl px-4 py-4">
          <div className="flex flex-col gap-2">
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Property</p>
              <p className="text-white font-semibold">{walkthrough.address}</p>
            </div>
            <div className="flex gap-4">
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Inspector</p>
                <p className="text-white text-sm">{walkthrough.inspectorName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Date</p>
                <p className="text-white text-sm">{formatDate(walkthrough.date)}</p>
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <span className="text-xs text-slate-400">
                {walkthrough.rooms.filter((r) => r.status === 'good').length} good
              </span>
              <span className="text-xs text-amber-400">
                {walkthrough.rooms.filter((r) => r.status === 'needs_attention').length} need attention
              </span>
              <span className="text-xs text-red-400">
                {walkthrough.rooms.filter((r) => r.status === 'urgent').length} urgent
              </span>
            </div>
          </div>
        </div>

        {/* Issues first */}
        {issueRooms.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">
              Rooms with Issues
            </h2>
            <div className="flex flex-col gap-2">
              {issueRooms.map((r) => (
                <RoomSummaryRow key={r.id} room={r} />
              ))}
            </div>
          </div>
        )}

        {/* All other rooms */}
        {otherRooms.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">
              All Rooms
            </h2>
            <div className="flex flex-col gap-2">
              {otherRooms.map((r) => (
                <RoomSummaryRow key={r.id} room={r} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      {!submitted && (
        <div className="sticky bottom-0 px-4 py-4 bg-[#0f172a]/95 border-t border-slate-800 flex flex-col gap-3">
          {submitError && (
            <p className="text-red-400 text-sm text-center">{submitError}</p>
          )}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full bg-green-600 hover:bg-green-500 active:bg-green-700 text-white text-lg font-semibold rounded-2xl py-4 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? 'Submitting...' : '📧 Submit Report'}
          </button>
          <button
            onClick={handleSaveDraft}
            disabled={submitting}
            className="w-full bg-slate-700 hover:bg-slate-600 active:bg-slate-800 text-slate-300 text-base font-semibold rounded-2xl py-3.5 transition-colors"
          >
            Save Draft
          </button>
        </div>
      )}

      {submitted && (
        <div className="px-4 py-4 border-t border-slate-800">
          <Link
            href="/"
            className="block w-full bg-blue-600 hover:bg-blue-500 text-white text-center text-lg font-semibold rounded-2xl py-4 transition-colors"
          >
            Back to Home
          </Link>
        </div>
      )}
    </div>
  );
}
