'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleKey = (digit: string) => {
    if (loading) return;
    if (digit === 'del') {
      setPin((p) => p.slice(0, -1));
      setError('');
      return;
    }
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      submitPin(next);
    }
  };

  const submitPin = async (value: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: value }),
      });
      if (res.ok) {
        router.push('/');
        router.refresh();
      } else {
        setPin('');
        setError('Incorrect PIN');
        setShake(true);
        setTimeout(() => setShake(false), 600);
      }
    } catch {
      setPin('');
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0f172a] px-6">
      <div className="w-full max-w-xs flex flex-col items-center gap-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white tracking-tight">Walkthrough</h1>
          <p className="text-slate-400 mt-2 text-sm">Enter your PIN to continue</p>
        </div>

        {/* PIN dots */}
        <div
          className={`flex gap-4 transition-transform ${shake ? 'animate-shake' : ''}`}
          style={shake ? { animation: 'shake 0.5s ease-in-out' } : {}}
        >
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border-2 transition-colors ${
                i < pin.length
                  ? 'bg-blue-400 border-blue-400'
                  : 'bg-transparent border-slate-500'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-red-400 text-sm font-medium">{error}</p>
        )}

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-3 w-full">
          {keys.map((key, idx) => {
            if (key === '') return <div key={idx} />;
            return (
              <button
                key={idx}
                onClick={() => handleKey(key)}
                disabled={loading || (key !== 'del' && pin.length >= 4)}
                className={`
                  h-16 rounded-2xl text-white font-semibold text-xl
                  transition-all active:scale-95
                  ${key === 'del'
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-300 text-base'
                    : 'bg-slate-700/70 hover:bg-slate-600/80'
                  }
                  disabled:opacity-40
                `}
              >
                {key === 'del' ? '⌫' : key}
              </button>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-8px); }
          80% { transform: translateX(8px); }
        }
        .animate-shake { animation: shake 0.5s ease-in-out; }
      `}</style>
    </div>
  );
}
