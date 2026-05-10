'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { buildDefaultRooms } from '@/lib/rooms';
import { saveWalkthrough, getSavedInspectorName, saveInspectorName } from '@/lib/storage';
import type { Walkthrough } from '@/lib/types';

function today() {
  return new Date().toISOString().split('T')[0];
}

export default function NewWalkthroughPage() {
  const router = useRouter();
  const [address, setAddress] = useState('');
  const [inspectorName, setInspectorName] = useState('');
  const [date] = useState(today());
  const [errors, setErrors] = useState<{ address?: string; inspector?: string }>({});

  useEffect(() => {
    const saved = getSavedInspectorName();
    if (saved) setInspectorName(saved);
  }, []);

  const handleStart = () => {
    const errs: typeof errors = {};
    if (!address.trim()) errs.address = 'Property address is required';
    if (!inspectorName.trim()) errs.inspector = 'Inspector name is required';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const id = crypto.randomUUID();
    const walkthrough: Walkthrough = {
      id,
      address: address.trim(),
      inspectorName: inspectorName.trim(),
      date,
      rooms: buildDefaultRooms(),
      status: 'draft',
      createdAt: new Date().toISOString(),
    };

    saveWalkthrough(walkthrough);
    saveInspectorName(inspectorName.trim());
    router.push(`/walkthrough/${id}`);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 pt-12 pb-6">
        <Link
          href="/"
          className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors text-xl"
        >
          ←
        </Link>
        <div>
          <h1 className="text-xl font-bold text-white">New Walkthrough</h1>
          <p className="text-slate-400 text-xs">Step 1 of 3 — Setup</p>
        </div>
      </header>

      <div className="flex-1 px-4 flex flex-col gap-6">
        {/* Property Address */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-2">
            Property Address <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              setErrors((prev) => ({ ...prev, address: undefined }));
            }}
            placeholder="e.g. 123 Main St, Phoenix, AZ 85001"
            className={`w-full bg-slate-800 border rounded-xl px-4 py-3.5 text-white placeholder-slate-500 text-base outline-none focus:ring-2 transition-all ${
              errors.address
                ? 'border-red-500 focus:ring-red-500/40'
                : 'border-slate-700 focus:ring-blue-500/40 focus:border-blue-500'
            }`}
          />
          {errors.address && (
            <p className="text-red-400 text-xs mt-1.5">{errors.address}</p>
          )}
        </div>

        {/* Inspector Name */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-2">
            Inspector Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={inspectorName}
            onChange={(e) => {
              setInspectorName(e.target.value);
              setErrors((prev) => ({ ...prev, inspector: undefined }));
            }}
            placeholder="e.g. Dominique R."
            className={`w-full bg-slate-800 border rounded-xl px-4 py-3.5 text-white placeholder-slate-500 text-base outline-none focus:ring-2 transition-all ${
              errors.inspector
                ? 'border-red-500 focus:ring-red-500/40'
                : 'border-slate-700 focus:ring-blue-500/40 focus:border-blue-500'
            }`}
          />
          {errors.inspector && (
            <p className="text-red-400 text-xs mt-1.5">{errors.inspector}</p>
          )}
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-2">Date</label>
          <div className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3.5 text-slate-400 text-base">
            {new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>
        </div>

        <div className="pt-2">
          <button
            onClick={handleStart}
            className="w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-lg font-semibold rounded-2xl py-5 transition-colors"
          >
            Start Inspection →
          </button>
        </div>
      </div>

      <div className="h-8" />
    </div>
  );
}
