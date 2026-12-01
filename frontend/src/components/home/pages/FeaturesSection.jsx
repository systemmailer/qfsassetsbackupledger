import React from 'react';
import { motion } from 'framer-motion';
import {
  LockOutlined,
  MonitorHeartOutlined,
  AccountTreeOutlined,
  AccountBalanceOutlined,
} from '@mui/icons-material';

const FEATURES = [
  {
    icon: <LockOutlined fontSize="large" />,
    title: 'Encrypted Asset Backup',
    desc: 'Your assets are protected by post-quantum cryptography. Every backup is sharded, encrypted, and distributed across air-gapped nodes — recoverable only by you.',
    tag: 'QFS Core',
    accent: 'cyan',
  },
  {
    icon: <MonitorHeartOutlined fontSize="large" />,
    title: 'Real-Time Security Monitoring',
    desc: '24/7 threat detection with instant alerts for unauthorized access attempts, anomalous transactions, and network intrusions across all connected wallets.',
    tag: 'Always On',
    accent: 'purple',
  },
  {
    icon: <AccountTreeOutlined fontSize="large" />,
    title: 'Multi-Chain Asset Recovery',
    desc: 'Recover assets across Bitcoin, Ethereum, Solana, BNB Chain, Polygon, and 50+ networks. One-click restoration from your encrypted vault backup.',
    tag: '50+ Networks',
    accent: 'cyan',
  },
  {
    icon: <AccountBalanceOutlined fontSize="large" />,
    title: 'Institutional Cold Storage',
    desc: 'Bank-grade cold storage with multi-signature authorization, hardware security modules, and geographically distributed vaults. Built for serious asset holders.',
    tag: 'Institutional',
    accent: 'gold',
  },
];

const accentMap = {
  cyan: {
    border: 'hover:border-qfs-cyan/40',
    glow: 'hover:shadow-[0_0_40px_rgba(0,245,255,0.15)]',
    icon: 'bg-qfs-cyan/10 border-qfs-cyan/20 text-qfs-cyan',
    tag: 'bg-qfs-cyan/10 text-qfs-cyan border-qfs-cyan/20',
    line: 'from-qfs-cyan/0 via-qfs-cyan/50 to-qfs-cyan/0',
  },
  purple: {
    border: 'hover:border-qfs-purple/40',
    glow: 'hover:shadow-[0_0_40px_rgba(139,0,255,0.15)]',
    icon: 'bg-qfs-purple/10 border-qfs-purple/20 text-purple-400',
    tag: 'bg-qfs-purple/10 text-purple-400 border-qfs-purple/20',
    line: 'from-qfs-purple/0 via-qfs-purple/50 to-qfs-purple/0',
  },
  gold: {
    border: 'hover:border-qfs-gold/40',
    glow: 'hover:shadow-[0_0_40px_rgba(255,215,0,0.12)]',
    icon: 'bg-qfs-gold/10 border-qfs-gold/20 text-qfs-gold',
    tag: 'bg-qfs-gold/10 text-qfs-gold border-qfs-gold/20',
    line: 'from-qfs-gold/0 via-qfs-gold/50 to-qfs-gold/0',
  },
};

export default function FeaturesSection() {
  return (
    <section className="relative py-28 px-6 md:px-12 bg-qfs-bg overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-qfs-purple/8 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <p className="text-xs font-bold tracking-widest text-qfs-cyan uppercase mb-3">
            Platform Capabilities
          </p>
          <h2 className="text-4xl md:text-5xl font-black text-white font-display mb-4">
            Everything you need to{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-qfs-cyan to-qfs-purple">
              protect and recover
            </span>
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-white/50">
            Each feature is built to a clear standard: your assets stay accessible to you and inaccessible to everyone else.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FEATURES.map((f, i) => {
            const a = accentMap[f.accent];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`relative glass-card rounded-2xl p-8 border border-white/8 transition-colors duration-300 cursor-default ${a.border}`}
              >
                <div className="flex items-start gap-5">
                  <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center flex-shrink-0 ${a.icon}`}>
                    {f.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold text-white">{f.title}</h3>
                    </div>
                    <p className="text-sm leading-relaxed text-white/55 mb-4">{f.desc}</p>
                    <span className={`inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full border ${a.tag}`}>
                      {f.tag}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
