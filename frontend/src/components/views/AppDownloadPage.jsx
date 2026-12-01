import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShieldOutlined, TrendingUpOutlined, AccountBalanceWalletOutlined,
  NotificationsActiveOutlined, BoltOutlined, WifiOutlined,
  GetAppOutlined, IosShareOutlined, MoreVertOutlined,
  AddToHomeScreenOutlined, CheckCircleOutlined, SwapHorizOutlined,
  LockOutlined, BarChartOutlined,
} from '@mui/icons-material'

// ── Phone screen slides ───────────────────────────────────────────────────────
const SCREENS = [
  {
    accent: '#00f5ff',
    label: 'Dashboard',
    icon: <BarChartOutlined style={{ fontSize: 15, color: '#00f5ff' }} />,
    preview: (
      <div className="flex flex-col gap-2.5 w-full">
        <div className="rounded-2xl p-3" style={{ background: 'rgba(0,245,255,0.07)', border: '1px solid rgba(0,245,255,0.15)' }}>
          <p className="text-[9px] text-white/40 uppercase tracking-widest mb-1">Net Asset Value</p>
          <p className="text-xl font-black text-white">$48,320.00</p>
          <p className="text-[11px] text-emerald-400 mt-1">▲ +$1,240.50 today</p>
        </div>
        {[
          { label: 'BTC', val: '$29,400', chg: '+2.4%', up: true },
          { label: 'ETH', val: '$1,820',  chg: '+1.1%', up: true },
          { label: 'SOL', val: '$142',    chg: '-0.8%', up: false },
        ].map(c => (
          <div key={c.label} className="flex items-center justify-between px-3 py-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
            <span className="text-[11px] font-bold text-white">{c.label}</span>
            <span className="text-[11px] text-white/70">{c.val}</span>
            <span className={`text-[11px] font-bold ${c.up ? 'text-emerald-400' : 'text-red-400'}`}>{c.chg}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    accent: '#a855f7',
    label: 'Portfolio',
    icon: <AccountBalanceWalletOutlined style={{ fontSize: 15, color: '#a855f7' }} />,
    preview: (
      <div className="flex flex-col gap-2.5 w-full">
        <p className="text-[9px] text-white/40 uppercase tracking-widest">Portfolio Allocation</p>
        <div className="flex items-center justify-center my-1">
          <svg viewBox="0 0 100 100" className="w-24 h-24">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(168,85,247,0.15)" strokeWidth="18" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#a855f7" strokeWidth="18"
              strokeDasharray="100 151" strokeDashoffset="25" strokeLinecap="round" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#00f5ff" strokeWidth="18"
              strokeDasharray="60 151" strokeDashoffset="-75" strokeLinecap="round" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#22c55e" strokeWidth="18"
              strokeDasharray="40 151" strokeDashoffset="-135" strokeLinecap="round" />
            <text x="50" y="54" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">3 Coins</text>
          </svg>
        </div>
        {[
          { sym: 'BTC', pct: '40%', color: '#f7931a' },
          { sym: 'ETH', pct: '35%', color: '#627eea' },
          { sym: 'SOL', pct: '25%', color: '#9945ff' },
        ].map(c => (
          <div key={c.sym} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: c.color }} />
            <span className="text-[11px] text-white/70 flex-1">{c.sym}</span>
            <span className="text-[11px] font-bold text-white">{c.pct}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    accent: '#22c55e',
    label: 'Security',
    icon: <ShieldOutlined style={{ fontSize: 15, color: '#22c55e' }} />,
    preview: (
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(34,197,94,0.1)', border: '1.5px solid rgba(34,197,94,0.3)' }}>
          <LockOutlined style={{ fontSize: 24, color: '#22c55e' }} />
        </div>
        <div className="text-center">
          <p className="text-[11px] font-black text-white">Quantum-Grade Security</p>
          <p className="text-[10px] text-white/40 mt-1 leading-relaxed">AES-256 encryption with zero-knowledge proofs on the QFS network</p>
        </div>
        {['KYC Verified', '2FA Enabled', 'Encrypted Vault'].map(f => (
          <div key={f} className="flex items-center gap-2 w-full px-3 py-2 rounded-xl" style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.15)' }}>
            <CheckCircleOutlined style={{ fontSize: 14, color: '#22c55e' }} />
            <span className="text-[11px] text-white/70">{f}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    accent: '#f59e0b',
    label: 'Alerts',
    icon: <NotificationsActiveOutlined style={{ fontSize: 15, color: '#f59e0b' }} />,
    preview: (
      <div className="flex flex-col gap-2.5 w-full">
        <p className="text-[9px] text-white/40 uppercase tracking-widest">Recent Notifications</p>
        {[
          { title: 'Deposit Confirmed', body: '$500 BTC deposit approved', time: '2m ago', color: '#22c55e' },
          { title: 'Price Alert',       body: 'BTC crossed $30,000',       time: '1h ago', color: '#00f5ff' },
          { title: 'Investment Return', body: '+$120 credited to balance',  time: '3h ago', color: '#a855f7' },
        ].map(n => (
          <div key={n.title} className="flex items-start gap-2.5 p-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: n.color }} />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold text-white">{n.title}</p>
              <p className="text-[10px] text-white/40 truncate">{n.body}</p>
            </div>
            <span className="text-[9px] text-white/25 flex-shrink-0">{n.time}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    accent: '#3b82f6',
    label: 'Exchange',
    icon: <SwapHorizOutlined style={{ fontSize: 15, color: '#3b82f6' }} />,
    preview: (
      <div className="flex flex-col gap-2.5 w-full">
        <p className="text-[9px] text-white/40 uppercase tracking-widest">Convert Holdings</p>
        <div className="p-3 rounded-xl" style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}>
          <p className="text-[9px] text-white/40 mb-1">From</p>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white">BTC</span>
            <span className="text-[11px] text-white/70">$500.00</span>
          </div>
        </div>
        <div className="flex justify-center">
          <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.15)' }}>
            <SwapHorizOutlined style={{ fontSize: 14, color: '#3b82f6' }} />
          </div>
        </div>
        <div className="p-3 rounded-xl" style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}>
          <p className="text-[9px] text-white/40 mb-1">To</p>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white">ETH</span>
            <span className="text-[11px] text-white/70">≈ 0.2747 ETH</span>
          </div>
        </div>
        <div className="w-full py-2 rounded-xl text-center text-[11px] font-bold text-white" style={{ background: 'linear-gradient(135deg,#3b82f6,#6366f1)' }}>
          Convert Now
        </div>
      </div>
    ),
  },
]

// ── Feature pills ─────────────────────────────────────────────────────────────
const FEATURES = [
  { icon: <WifiOutlined style={{ fontSize: 18 }} />,              label: 'Works Offline',      color: '#00f5ff' },
  { icon: <BoltOutlined style={{ fontSize: 18 }} />,              label: 'Lightning Fast',     color: '#f59e0b' },
  { icon: <ShieldOutlined style={{ fontSize: 18 }} />,            label: 'Bank-Level Security', color: '#22c55e' },
  { icon: <TrendingUpOutlined style={{ fontSize: 18 }} />,        label: 'Live Prices',        color: '#a855f7' },
  { icon: <NotificationsActiveOutlined style={{ fontSize: 18 }} />, label: 'Push Alerts',      color: '#f97316' },
  { icon: <GetAppOutlined style={{ fontSize: 18 }} />,            label: 'No App Store',       color: '#3b82f6' },
]

function detectPlatform() {
  const ua = navigator.userAgent
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios'
  if (/android/i.test(ua)) return 'android'
  return 'desktop'
}

// ── Phone mockup ──────────────────────────────────────────────────────────────
const PhoneMockup = ({ screenIdx, accent }) => (
  <div className="relative flex-shrink-0" style={{ width: 270, height: 520 }}>
    {/* Glow */}
    <div className="absolute inset-0 rounded-[40px] blur-2xl opacity-30 transition-all duration-700"
      style={{ background: accent, transform: 'scale(0.85) translateY(10%)' }} />

    {/* Frame */}
    <div className="relative w-full h-full rounded-[40px] overflow-hidden"
      style={{ background: '#0d0d1a', border: '2px solid rgba(255,255,255,0.12)', boxShadow: '0 30px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)' }}>

      {/* Notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-5 rounded-b-2xl z-10"
        style={{ background: '#0d0d1a', border: '2px solid rgba(255,255,255,0.08)', borderTop: 'none' }} />

      {/* Status bar */}
      <div className="flex items-center justify-between px-5 pt-7 pb-2">
        <span className="text-[9px] font-bold text-white/50">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 rounded-sm bg-white/40" />
          <div className="w-1 h-1.5 rounded-sm bg-white/20" />
        </div>
      </div>

      {/* App header */}
      <div className="flex items-center gap-2 px-4 pb-3 border-b border-white/5">
        <img src="/qfslogo.png" alt="QFS" className="w-6 h-6 rounded-lg object-cover" />
        <span className="text-[11px] font-black text-white tracking-wide">QFS Vault</span>
        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" style={{ boxShadow: '0 0 6px #22c55e' }} />
      </div>

      {/* Screen content */}
      <div className="px-3 pt-3 pb-4 overflow-hidden h-[calc(100%-110px)]">
        <AnimatePresence mode="wait">
          <motion.div key={screenIdx}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.35 }}
            className="h-full"
          >
            {SCREENS[screenIdx].preview}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom nav */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-around items-center px-2 py-2 border-t border-white/5"
        style={{ background: 'rgba(13,13,26,0.95)', backdropFilter: 'blur(10px)' }}>
        {SCREENS.map((s, i) => (
          <div key={i} className="flex flex-col items-center gap-0.5">
            <div style={{ color: i === screenIdx ? s.accent : 'rgba(255,255,255,0.2)', transition: 'color 0.3s', fontSize: 0 }}>
              {React.cloneElement(s.icon, { style: { fontSize: 15, color: i === screenIdx ? s.accent : 'rgba(255,255,255,0.2)' } })}
            </div>
            <span className="text-[7px]" style={{ color: i === screenIdx ? s.accent : 'rgba(255,255,255,0.2)' }}>
              {s.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
)

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AppDownloadPage() {
  const [screenIdx, setScreenIdx] = useState(0)
  const [platform, setPlatform] = useState('desktop')
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [installing, setInstalling] = useState(false)
  const [installed, setInstalled] = useState(false)

  const accent = SCREENS[screenIdx].accent

  // Auto-cycle screens
  useEffect(() => {
    const t = setInterval(() => setScreenIdx(i => (i + 1) % SCREENS.length), 3000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    setPlatform(detectPlatform())
    const handler = (e) => { e.preventDefault(); setDeferredPrompt(e) }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => setInstalled(true))
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (deferredPrompt) {
      setInstalling(true)
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      setInstalling(false)
      setDeferredPrompt(null)
      if (outcome === 'accepted') setInstalled(true)
    }
  }

  const IOS_STEPS = [
    { icon: <IosShareOutlined style={{ fontSize: 18, color: accent }} />, text: 'Tap the Share button at the bottom of Safari' },
    { icon: <AddToHomeScreenOutlined style={{ fontSize: 18, color: accent }} />, text: 'Tap "Add to Home Screen"' },
    { icon: <CheckCircleOutlined style={{ fontSize: 18, color: '#22c55e' }} />, text: 'Tap "Add" — done!' },
  ]
  const ANDROID_STEPS = [
    { icon: <MoreVertOutlined style={{ fontSize: 18, color: accent }} />, text: 'Tap the three-dot menu in Chrome' },
    { icon: <AddToHomeScreenOutlined style={{ fontSize: 18, color: accent }} />, text: 'Tap "Add to Home screen"' },
    { icon: <CheckCircleOutlined style={{ fontSize: 18, color: '#22c55e' }} />, text: 'Tap "Add" — installs instantly' },
  ]
  const DESKTOP_STEPS = [
    { icon: <GetAppOutlined style={{ fontSize: 18, color: accent }} />, text: 'Click the install icon (⊕) in your browser address bar' },
    { icon: <CheckCircleOutlined style={{ fontSize: 18, color: '#22c55e' }} />, text: 'Click "Install" in the prompt' },
  ]
  const steps = platform === 'ios' ? IOS_STEPS : platform === 'android' ? ANDROID_STEPS : DESKTOP_STEPS

  return (
    <div className="min-h-screen bg-[#05050f] text-white overflow-x-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full blur-[140px] opacity-10 transition-all duration-1000"
          style={{ background: accent }} />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[120px] opacity-8"
          style={{ background: '#a855f7' }} />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-5 py-16 md:py-24">

        {/* ── Hero ── */}
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-20 mb-24">

          {/* Left copy */}
          <div className="flex-1 text-center lg:text-left">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-xs font-bold"
              style={{ background: `${accent}15`, border: `1px solid ${accent}30`, color: accent }}>
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: accent }} />
              Available on all devices — no app store needed
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight mb-6">
              <span className="text-white">Your Wealth,</span>
              <br />
              <span className="bg-clip-text text-transparent transition-all duration-700"
                style={{ backgroundImage: `linear-gradient(135deg, ${accent}, #ffffff)` }}>
                In Your Pocket
              </span>
            </h1>

            <p className="text-base md:text-lg text-white/50 leading-relaxed mb-8 max-w-md mx-auto lg:mx-0">
              Install the QFS Vault app directly from your browser. No app store, no waiting — just tap and go.
            </p>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-10">
              {FEATURES.map(f => (
                <div key={f.label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                  style={{ background: `${f.color}10`, border: `1px solid ${f.color}25`, color: f.color }}>
                  {f.icon}
                  {f.label}
                </div>
              ))}
            </div>

            {/* CTA */}
            {installed ? (
              <div className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl font-bold text-sm text-emerald-400"
                style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)' }}>
                <CheckCircleOutlined />
                App installed successfully!
              </div>
            ) : deferredPrompt ? (
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleInstall} disabled={installing}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-black text-sm text-[#05050f] transition-all disabled:opacity-60"
                style={{ background: accent, boxShadow: `0 0 40px ${accent}40` }}>
                <GetAppOutlined />
                {installing ? 'Installing…' : 'Install App — Free'}
              </motion.button>
            ) : (
              <div className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl font-bold text-sm"
                style={{ background: `${accent}10`, border: `1px solid ${accent}30`, color: accent }}>
                <GetAppOutlined />
                Follow the steps below to install
              </div>
            )}
          </div>

          {/* Phone mockup */}
          <div className="flex flex-col items-center">
            <PhoneMockup screenIdx={screenIdx} accent={accent} />
          </div>
        </div>

        {/* ── How to install ── */}
        <div className="max-w-lg mx-auto">
          <p className="text-center text-[11px] font-bold text-white/25 uppercase tracking-widest mb-6">
            How to install on {platform === 'ios' ? 'iPhone / iPad' : platform === 'android' ? 'Android' : 'Desktop'}
          </p>

          <div className="rounded-3xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            {steps.map((step, i) => (
              <div key={i} className="flex items-start gap-4 p-5 border-b last:border-b-0 border-white/5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  {step.icon}
                </div>
                <div className="flex-1 pt-1">
                  <span className="text-[10px] font-bold text-white/25 mr-2">0{i + 1}</span>
                  <span className="text-sm text-white/70">{step.text}</span>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-white/25 mt-6">
            Works on Chrome, Safari, Edge and Firefox · iOS 16.4+ · Android 8+
          </p>
        </div>

      </div>
    </div>
  )
}
