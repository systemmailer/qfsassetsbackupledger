import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CloseOutlined, GetAppOutlined, IosShareOutlined,
  MoreVertOutlined, AddToHomeScreenOutlined, CheckCircleOutlined,
  WifiOutlined, BoltOutlined, PhoneIphoneOutlined,
} from '@mui/icons-material'

const STORAGE_KEY = 'qfs_install_dismissed'

function detectPlatform() {
  const ua = navigator.userAgent
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios'
  if (/android/i.test(ua)) return 'android'
  return 'desktop'
}

const IOS_STEPS = [
  { icon: <IosShareOutlined style={{ fontSize: 20, color: '#00f5ff' }} />, text: 'Tap the Share button at the bottom of your browser' },
  { icon: <AddToHomeScreenOutlined style={{ fontSize: 20, color: '#00f5ff' }} />, text: 'Scroll down and tap "Add to Home Screen"' },
  { icon: <CheckCircleOutlined style={{ fontSize: 20, color: '#22c55e' }} />, text: 'Tap "Add" — the app will appear on your home screen' },
]

const ANDROID_STEPS = [
  { icon: <MoreVertOutlined style={{ fontSize: 20, color: '#00f5ff' }} />, text: 'Tap the three-dot menu in Chrome' },
  { icon: <AddToHomeScreenOutlined style={{ fontSize: 20, color: '#00f5ff' }} />, text: 'Tap "Add to Home screen" or "Install app"' },
  { icon: <CheckCircleOutlined style={{ fontSize: 20, color: '#22c55e' }} />, text: 'Tap "Add" — the app installs instantly' },
]

const DESKTOP_STEPS = [
  { icon: <GetAppOutlined style={{ fontSize: 20, color: '#00f5ff' }} />, text: 'Click the install icon (⊕) in your browser address bar' },
  { icon: <CheckCircleOutlined style={{ fontSize: 20, color: '#22c55e' }} />, text: 'Click "Install" in the prompt that appears' },
]

export default function InstallPrompt() {
  const [show, setShow] = useState(false)
  const [platform, setPlatform] = useState('desktop')
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [installing, setInstalling] = useState(false)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    // Don't show if already standalone or dismissed recently
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    if (isStandalone) return

    const dismissed = localStorage.getItem(STORAGE_KEY)
    if (dismissed && Date.now() - Number(dismissed) < 7 * 24 * 60 * 60 * 1000) return

    setPlatform(detectPlatform())

    // Capture the native install prompt (Chrome/Android/Desktop)
    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShow(true)
    }
    window.addEventListener('beforeinstallprompt', handler)

    // iOS doesn't fire beforeinstallprompt — show manual guide after 3s
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
      const t = setTimeout(() => setShow(true), 3000)
      return () => clearTimeout(t)
    }

    window.addEventListener('appinstalled', () => { setInstalled(true); setShow(false) })

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, String(Date.now()))
    setShow(false)
  }

  const handleInstall = async () => {
    if (deferredPrompt) {
      setInstalling(true)
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      setInstalling(false)
      setDeferredPrompt(null)
      if (outcome === 'accepted') { setInstalled(true); setShow(false) }
    }
  }

  const steps = platform === 'ios' ? IOS_STEPS : platform === 'android' ? ANDROID_STEPS : DESKTOP_STEPS

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Backdrop */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm"
            onClick={dismiss} />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-[91] bg-[#0f0f1a] border-t border-white/10 rounded-t-3xl p-6 max-w-lg mx-auto"
            style={{ paddingBottom: 'max(24px, env(safe-area-inset-bottom))' }}
          >
            {/* Handle */}
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />

            {/* Close */}
            <button onClick={dismiss}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/8 flex items-center justify-center text-white/40 hover:text-white transition-colors">
              <CloseOutlined style={{ fontSize: 16 }} />
            </button>

            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#00f5ff]/20 flex-shrink-0">
                <img src="/qfslogo.png" alt="QFS" className="w-full h-full object-cover" />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">Install QFS Vault</h2>
                <p className="text-xs text-white/40 mt-0.5">Add to your home screen for the best experience</p>
              </div>
            </div>

            {/* Benefits */}
            <div className="grid grid-cols-3 gap-2 mb-6">
              {[
                { label: 'Offline Access', icon: <WifiOutlined style={{ fontSize: 20, color: '#00f5ff' }} /> },
                { label: 'Faster Load',   icon: <BoltOutlined  style={{ fontSize: 20, color: '#f59e0b' }} /> },
                { label: 'App Feel',      icon: <PhoneIphoneOutlined style={{ fontSize: 20, color: '#a855f7' }} /> },
              ].map(b => (
                <div key={b.label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/3 border border-white/8">
                  {b.icon}
                  <span className="text-[10px] font-bold text-white/50 text-center">{b.label}</span>
                </div>
              ))}
            </div>

            {/* Steps */}
            <div className="space-y-3 mb-6">
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">How to install</p>
              {steps.map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                    {step.icon}
                  </div>
                  <p className="text-sm text-white/70 pt-1 leading-snug">{step.text}</p>
                </div>
              ))}
            </div>

            {/* CTA — only show native button if prompt is available */}
            {deferredPrompt ? (
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleInstall} disabled={installing}
                className="w-full py-4 rounded-2xl font-black text-sm text-[#0a0a0f] bg-[#00f5ff] hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ boxShadow: '0 0 30px rgba(0,245,255,0.3)' }}>
                <GetAppOutlined style={{ fontSize: 18 }} />
                {installing ? 'Installing…' : 'Install Now'}
              </motion.button>
            ) : (
              <button onClick={dismiss}
                className="w-full py-4 rounded-2xl font-bold text-sm text-white/60 bg-white/5 border border-white/10 hover:bg-white/8 transition-all">
                Got it, I'll do it manually
              </button>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
