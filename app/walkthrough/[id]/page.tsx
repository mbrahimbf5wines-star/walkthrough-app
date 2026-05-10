'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getWalkthrough, saveWalkthrough } from '@/lib/storage';
import type { Walkthrough, RoomStatus, RoomInspection, Photo } from '@/lib/types';

const STATUS_CONFIG = {
  good: { emoji: '✅', label: 'Good', color: 'text-green-400', bg: 'bg-green-900/30', border: 'border-green-700/50' },
  needs_attention: { emoji: '⚠️', label: 'Needs Attention', color: 'text-amber-400', bg: 'bg-amber-900/30', border: 'border-amber-700/50' },
  urgent: { emoji: '🔴', label: 'Urgent', color: 'text-red-400', bg: 'bg-red-900/30', border: 'border-red-700/50' },
  na: { emoji: '⬜', label: 'N/A', color: 'text-slate-400', bg: 'bg-slate-800/60', border: 'border-slate-600/50' },
  pending: { emoji: '—', label: 'Not Set', color: 'text-slate-500', bg: 'bg-slate-800/30', border: 'border-slate-700/30' },
} as const;

function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="px-4 py-3 bg-[#0f172a]/80 border-b border-slate-800 sticky top-0 z-10">
      <div className="flex justify-between text-xs text-slate-400 mb-1.5">
        <span>{done} of {total} rooms done</span>
        <span>{pct}%</span>
      </div>
      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function PhotoThumbnail({ photo, onDelete }: { photo: Photo; onDelete: () => void }) {
  const [viewing, setViewing] = useState(false);
  return (
    <>
      <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-700 flex-shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.url}
          alt="Room photo"
          className="w-full h-full object-cover cursor-pointer"
          onClick={() => setViewing(true)}
        />
        <button
          onClick={onDelete}
          className="absolute top-1 right-1 w-5 h-5 bg-black/70 rounded-full flex items-center justify-center text-white text-xs hover:bg-red-600 transition-colors"
        >
          ×
        </button>
      </div>

      {viewing && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setViewing(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt="Full size"
            className="max-w-full max-h-full rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={() => setViewing(false)}
            className="absolute top-6 right-6 w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-white text-lg"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}

function RoomCard({
  room,
  onChange,
}: {
  room: RoomInspection;
  onChange: (updated: RoomInspection) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const cfg = STATUS_CONFIG[room.status];
  const isDone = room.status !== 'pending';

  const handleStatusChange = (status: RoomStatus) => {
    onChange({ ...room, status });
    if (!expanded) setExpanded(true);
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadProgress(10);

    const newPhotos: Photo[] = [];
    for (const file of Array.from(files)) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('roomId', room.id);

        setUploadProgress(40);
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        setUploadProgress(80);

        if (res.ok) {
          const data = await res.json();
          newPhotos.push({
            id: crypto.randomUUID(),
            url: data.url,
            filename: file.name,
            uploadedAt: new Date().toISOString(),
          });
        } else {
          // Fallback: use local object URL so inspection can continue even without Blob
          const localUrl = URL.createObjectURL(file);
          newPhotos.push({
            id: crypto.randomUUID(),
            url: localUrl,
            filename: file.name,
            uploadedAt: new Date().toISOString(),
          });
        }
      } catch {
        const localUrl = URL.createObjectURL(file);
        newPhotos.push({
          id: crypto.randomUUID(),
          url: localUrl,
          filename: file.name,
          uploadedAt: new Date().toISOString(),
        });
      }
    }

    setUploadProgress(100);
    onChange({ ...room, photos: [...room.photos, ...newPhotos] });
    if (fileRef.current) fileRef.current.value = '';

    setTimeout(() => {
      setUploading(false);
      setUploadProgress(0);
    }, 400);
  };

  const handleDeletePhoto = (photoId: string) => {
    onChange({ ...room, photos: room.photos.filter((p) => p.id !== photoId) });
  };

  return (
    <div className={`rounded-2xl border bg-white/5 overflow-hidden transition-all ${isDone ? cfg.border : 'border-slate-700/40'}`}>
      {/* Room header / summary row */}
      <button
        className="w-full flex items-center gap-3 px-4 py-4 text-left"
        onClick={() => setExpanded((e) => !e)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white text-sm">
              {room.id === 'other' && room.customLabel ? room.customLabel : room.label}
            </span>
            {room.photos.length > 0 && (
              <span className="text-xs text-slate-400">📷 {room.photos.length}</span>
            )}
          </div>
          {isDone && (
            <p className={`text-xs mt-0.5 ${cfg.color}`}>
              {cfg.emoji} {cfg.label}
            </p>
          )}
          {room.notes && !expanded && (
            <p className="text-xs text-slate-500 mt-0.5 truncate">{room.notes}</p>
          )}
        </div>
        <span className="text-slate-500 text-sm">{expanded ? '▲' : '▼'}</span>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="px-4 pb-4 flex flex-col gap-4 border-t border-slate-700/40">
          {/* Custom label for "Other" */}
          {room.id === 'other' && (
            <div className="pt-4">
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Custom Room Name</label>
              <input
                type="text"
                value={room.customLabel ?? ''}
                onChange={(e) => onChange({ ...room, customLabel: e.target.value })}
                placeholder="e.g. Storage Room"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
              />
            </div>
          )}

          {/* Status selector */}
          <div className="pt-3">
            <p className="text-xs font-semibold text-slate-400 mb-2">Status</p>
            <div className="grid grid-cols-2 gap-2">
              {(['good', 'needs_attention', 'urgent', 'na'] as RoomStatus[]).map((s) => {
                const c = STATUS_CONFIG[s];
                const active = room.status === s;
                return (
                  <button
                    key={s}
                    onClick={() => handleStatusChange(s)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                      active
                        ? `${c.bg} ${c.border} ${c.color}`
                        : 'bg-slate-800/50 border-slate-700/50 text-slate-400 hover:bg-slate-700/50'
                    }`}
                  >
                    <span>{c.emoji}</span>
                    <span className="text-xs">{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Notes (optional)</label>
            <textarea
              value={room.notes}
              onChange={(e) => onChange({ ...room, notes: e.target.value })}
              placeholder="Any observations, maintenance needed, etc."
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 resize-none"
            />
          </div>

          {/* Photos */}
          <div>
            <p className="text-xs font-semibold text-slate-400 mb-2">Photos</p>
            {room.photos.length > 0 && (
              <div className="flex gap-2 flex-wrap mb-3">
                {room.photos.map((photo) => (
                  <PhotoThumbnail
                    key={photo.id}
                    photo={photo}
                    onDelete={() => handleDeletePhoto(photo.id)}
                  />
                ))}
              </div>
            )}

            {uploading && (
              <div className="mb-3">
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">Uploading...</p>
              </div>
            )}

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              multiple
              className="hidden"
              onChange={handlePhotoSelect}
            />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-600 text-slate-400 text-sm hover:border-blue-500 hover:text-blue-400 transition-colors disabled:opacity-50"
            >
              📷 Add Photo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WalkthroughPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [walkthrough, setWalkthrough] = useState<Walkthrough | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const w = getWalkthrough(id);
    if (!w) {
      router.replace('/');
      return;
    }
    if (w.status === 'submitted') {
      router.replace(`/walkthrough/${id}/summary`);
      return;
    }
    setWalkthrough(w);
    setLoading(false);
  }, [id, router]);

  const handleRoomChange = useCallback(
    (updated: RoomInspection) => {
      setWalkthrough((prev) => {
        if (!prev) return prev;
        const rooms = prev.rooms.map((r) => (r.id === updated.id ? updated : r));
        const next = { ...prev, rooms };
        saveWalkthrough(next);
        return next;
      });
    },
    []
  );

  if (loading || !walkthrough) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  const done = walkthrough.rooms.filter((r) => r.status !== 'pending').length;
  const total = walkthrough.rooms.length;

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 pt-10 pb-3">
        <Link
          href="/"
          className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors text-xl flex-shrink-0"
        >
          ←
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-bold text-white truncate">{walkthrough.address}</h1>
          <p className="text-slate-400 text-xs">Step 2 of 3 — Inspection</p>
        </div>
      </header>

      <ProgressBar done={done} total={total} />

      {/* Room list */}
      <div className="flex-1 px-4 py-4 flex flex-col gap-3">
        {walkthrough.rooms.map((room) => (
          <RoomCard key={room.id} room={room} onChange={handleRoomChange} />
        ))}
      </div>

      {/* Continue to summary */}
      <div className="sticky bottom-0 px-4 py-4 bg-[#0f172a]/95 border-t border-slate-800">
        <Link
          href={`/walkthrough/${id}/summary`}
          className="block w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-center text-lg font-semibold rounded-2xl py-4 transition-colors"
        >
          Review & Submit →
        </Link>
      </div>
    </div>
  );
}
