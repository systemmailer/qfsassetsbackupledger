import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShieldOutlined, AccountBalanceWalletOutlined,
  TrendingUpOutlined, NotificationsActiveOutlined,
} from '@mui/icons-material'

const SLIDES = [
  {
    icon: <ShieldOutlined style={{ fontSize: 48, color: '#00f5ff' }} />,
    title: 'Quantum-Grade Security',
    body: 'Your assets are protected by AES-256 encryption and zero-knowledge proofs on the QFS network.',
    accent: '#00f5ff',
  },
  {
    icon: <AccountBalanceWalletOutlined style={{ fontSize: 48, color: '#a855f7' }} />,
    title: 'Multi-Asset Vault',
    body: 'Hold, track and manage crypto, memberships, and real-world assets all in one place.',
    accent: '#a855f7',
  },
  {
    icon: <TrendingUpOutlined style={{ fontSize: 48, color: '#22c55e' }} />,
    title: 'Live Portfolio Tracking',
    body: 'Real-time prices, P&L, and portfolio valuation synced every 30 seconds.',
    accent: '#22c55e',
  },
  {
    icon: <NotificationsActiveOutlined style={{ fontSize: 48, color: '#f59e0b' }} />,
    title: 'Instant Alerts',
    body: 'Get notified the moment your deposits are confirmed or orders are processed.',
    accent: '#f59e0b',
  },
]

export default function OnboardingScreen({ onDone }) {
  const [idx, setIdx] = useState(0)
  const slide = SLIDES[idx]
  const isLast = idx === SLIDES.length - 1

  const next = () => {
    if (isLast) { onDone(); return }
    setIdx(i => i + 1)
  }

  return (
    <div className="fixed inset-0 z-[100] bg-[#0a0a0f] flex flex-col items-center justify-between px-8 py-safe overflow-hidden"
      style={{ paddingTop: 'max(48px, env(safe-area-inset-top))', paddingBottom: 'max(40px, env(safe-area-inset-bottom))' }}>

      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-[120px] transition-all duration-700"
          style={{ background: `${slide.accent}20` }} />
      </div>

      {/* Skip */}
      <div className="relative z-10 w-full flex justify-end">
        <button onClick={onDone} className="text-xs font-bold text-white/30 hover:text-white/60 transition-colors px-2 py-1">
          Skip
        </button>
      </div>

      {/* Slide content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center gap-6 max-w-xs">
        <AnimatePresence mode="wait">
          <motion.div key={idx}
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center gap-6">
            <div className="w-24 h-24 rounded-3xl flex items-center justify-center"
              style={{ background: `${slide.accent}15`, border: `1.5px solid ${slide.accent}30` }}>
              {slide.icon}
            </div>
            <div>
              <h2 className="text-2xl font-black text-white mb-3">{slide.title}</h2>
              <p className="text-sm text-white/50 leading-relaxed">{slide.body}</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots + button */}
      <div className="relative z-10 w-full flex flex-col items-center gap-6">
        <div className="flex gap-2">
          {SLIDES.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === idx ? 24 : 8, height: 8,
                background: i === idx ? slide.accent : 'rgba(255,255,255,0.15)',
              }} />
          ))}
        </div>

        <motion.button whileTap={{ scale: 0.97 }} onClick={next}
          className="w-full max-w-xs py-4 rounded-2xl font-black text-sm text-[#0a0a0f] transition-all"
          style={{ background: slide.accent, boxShadow: `0 0 30px ${slide.accent}40` }}>
          {isLast ? 'Get Started' : 'Continue'}
        </motion.button>
      </div>
    </div>
  )
}
