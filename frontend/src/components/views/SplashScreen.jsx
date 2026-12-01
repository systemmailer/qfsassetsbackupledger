import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState(0) // 0=logo, 1=text, 2=bar, 3=fadeout
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 600)
    const t2 = setTimeout(() => setPhase(2), 1100)
    const t3 = setTimeout(() => setPhase(3), 2200)
    const t4 = setTimeout(() => onDone(), 2700)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4) }
  }, [onDone])

  useEffect(() => {
    if (phase < 2) return
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(interval); return 100; }
        return Math.min(100, p + Math.random() * 18 + 8)
      })
    }, 120)
    return () => clearInterval(interval)
  }, [phase])

  return (
    <motion.div
      animate={{ opacity: phase === 3 ? 0 : 1 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden"
      style={{ background: '#0a0a0f' }}
    >
      {/* Animated grid */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(16,185,129,0.04) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(16,185,129,0.04) 1px, transparent 1px)`,
          backgroundSize: '48px 48px',
        }} />

      {/* Radial vignette over grid */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 70% 70% at 50% 50%, transparent 30%, #0a0a0f 100%)' }} />

      {/* Emerald orbs */}
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[20%] left-[15%] w-64 h-64 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)', filter: 'blur(40px)' }}
      />
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
        className="absolute bottom-[20%] right-[15%] w-72 h-72 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.09) 0%, transparent 70%)', filter: 'blur(50px)' }}
      />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center gap-7">

        {/* Logo */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.55, ease: [0.34, 1.56, 0.64, 1] }}
          className="relative"
        >
          {/* Outer pulse ring */}
          <motion.div
            animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
            className="absolute inset-0 rounded-3xl pointer-events-none"
            style={{ background: 'rgba(16,185,129,0.2)', margin: '-8px' }}
          />
          {/* Logo container */}
          <div className="relative w-24 h-24 rounded-3xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(16,185,129,0.05) 100%)',
              border: '1px solid rgba(16,185,129,0.3)',
              boxShadow: '0 0 40px rgba(16,185,129,0.2), inset 0 1px 0 rgba(255,255,255,0.05)',
            }}>
            <img src="/qfslogo.png" alt="QFS" className="w-16 h-16 object-contain" />
          </div>
        </motion.div>

        {/* Brand name + tagline */}
        <AnimatePresence>
          {phase >= 1 && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-center"
            >
              <p className="text-2xl font-black text-white tracking-[0.15em] uppercase">
                QFS <span style={{ color: '#10b981' }}>Ledger</span>
              </p>
              <p className="text-[11px] text-white/35 tracking-[0.35em] uppercase mt-1.5">
                Quantum Financial System
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Status + progress */}
        <AnimatePresence>
          {phase >= 2 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col items-center gap-3"
            >
              {/* Scanning bar */}
              <div className="w-44 h-0.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #059669, #10b981, #34d399)' }}
                  animate={{ width: `${Math.min(progress, 100)}%` }}
                  transition={{ duration: 0.15, ease: 'linear' }}
                />
              </div>
              <p className="text-[10px] text-white/25 tracking-[0.25em] uppercase">
                Securing connection
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Corner marks — subtle UI detail */}
      {['top-6 left-6', 'top-6 right-6', 'bottom-6 left-6', 'bottom-6 right-6'].map((pos, i) => (
        <div key={i} className={`absolute ${pos} w-4 h-4 pointer-events-none`}
          style={{ opacity: 0.15 }}>
          <div className="absolute top-0 left-0 w-full h-px bg-emerald-400" />
          <div className="absolute top-0 left-0 h-full w-px bg-emerald-400" />
        </div>
      ))}
    </motion.div>
  )
}
