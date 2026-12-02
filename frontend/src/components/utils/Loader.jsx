import React, { useEffect, useState } from 'react';

const Loader = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 85) { clearInterval(interval); return p; }
        return p + Math.random() * 12;
      });
    }, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 bg-[#0a0a0f] flex flex-col items-center justify-center z-50 overflow-hidden">

      {/* Subtle background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)' }} />

      {/* Center stack */}
      <div className="relative flex flex-col items-center gap-8">

        {/* Logo + rotating ring */}
        <div className="relative w-24 h-24 flex items-center justify-center">
          {/* Outer spinning ring */}
          <svg className="absolute inset-0 w-full h-full" style={{ animation: 'spin 2.4s linear infinite' }} viewBox="0 0 96 96">
            <circle cx="48" cy="48" r="44" fill="none" stroke="rgba(16,185,129,0.12)" strokeWidth="1.5" />
            <circle cx="48" cy="48" r="44" fill="none" stroke="#10b981" strokeWidth="1.5"
              strokeDasharray="60 216" strokeLinecap="round"
              style={{ transformOrigin: '48px 48px' }} />
          </svg>
          {/* Inner counter-spin ring */}
          <svg className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)]"
            style={{ animation: 'spin 3.6s linear infinite reverse' }} viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(16,185,129,0.08)" strokeWidth="1" />
            <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(16,185,129,0.4)" strokeWidth="1"
              strokeDasharray="20 206" strokeLinecap="round" />
          </svg>
          {/* Logo */}
          <div className="relative w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center"
            style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <img src="/qfslogo.png" alt="QFS" className="w-10 h-10 object-contain" />
          </div>
        </div>

        {/* Brand */}
        <div className="text-center">
          <p className="text-base font-black text-white tracking-[0.2em] uppercase">QFS Assets Backup Ledger</p>
          <p className="text-[10px] text-white/30 tracking-[0.3em] uppercase mt-1">Initializing secure session</p>
        </div>

        {/* Progress bar */}
        <div className="w-48 h-px bg-white/8 rounded-full overflow-hidden">
          <div className="h-full rounded-full bg-emerald-500 transition-all duration-300 ease-out"
            style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Loader;
