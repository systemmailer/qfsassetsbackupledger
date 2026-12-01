import React from 'react';
import { motion } from 'framer-motion';
import {
  BoltOutlined,
  ShieldOutlined,
  TrendingUpOutlined,
  PublicOutlined,
  CompareArrowsOutlined,
  VerifiedOutlined,
  DataObjectOutlined,
  CloudDoneOutlined,
} from '@mui/icons-material';

const ADVANTAGE_STATS = [
  { icon: <BoltOutlined />, value: '10,000x', label: 'Faster than RSA', sub: 'Key generation speed', accent: 'cyan' },
  { icon: <ShieldOutlined />, value: '∞', label: 'Brute-force resistant', sub: 'Quantum key space', accent: 'purple' },
  { icon: <TrendingUpOutlined />, value: '99.97%', label: 'Threat detection', sub: 'AI-powered monitoring', accent: 'cyan' },
  { icon: <PublicOutlined />, value: '6', label: 'Continents covered', sub: 'Global node network', accent: 'gold' },
];

const ADVANTAGE_CARDS = [
  {
    icon: <CompareArrowsOutlined fontSize="large" />,
    title: 'Post-Quantum vs Classical Encryption',
    desc: 'Classical encryption relies on math problems that quantum computers can solve quickly. Our post-quantum algorithms are based on lattice problems — hard even for quantum computers with millions of qubits.',
    highlight: 'Designed to last 50+ years',
    accent: 'cyan',
  },
  {
    icon: <DataObjectOutlined fontSize="large" />,
    title: 'Zero-Knowledge Proof System',
    desc: 'Our ZK-SNARK implementation lets you prove ownership and compliance without revealing any underlying data. Verify your backup, prove your identity, satisfy regulators — without exposing sensitive information.',
    highlight: 'Your data stays private',
    accent: 'purple',
  },
  {
    icon: <CloudDoneOutlined fontSize="large" />,
    title: 'Quantum-Resistant Key Derivation',
    desc: 'Traditional HD wallet derivation uses ECDSA, which is vulnerable to Shor\'s algorithm. Our key derivation uses CRYSTALS-Dilithium and SPHINCS+ — NIST-approved schemes that remain secure after quantum supremacy.',
    highlight: 'NIST PQC Round 3 standard',
    accent: 'cyan',
  },
  {
    icon: <VerifiedOutlined fontSize="large" />,
    title: 'Continuous Integrity Checks',
    desc: 'Every 60 seconds, our system runs a cryptographic integrity check across all 12 vault nodes. Any discrepancy triggers an immediate alert and automatic re-backup from the nearest healthy node.',
    highlight: 'Checked every 60 seconds',
    accent: 'gold',
  },
];

const accentStyles = {
  cyan: {
    icon: 'text-qfs-cyan bg-qfs-cyan/10 border-qfs-cyan/20',
    stat: 'text-qfs-cyan',
    highlight: 'text-qfs-cyan bg-qfs-cyan/8 border-qfs-cyan/20',
    border: 'hover:border-qfs-cyan/30',
    glow: 'hover:shadow-[0_0_40px_rgba(0,245,255,0.1)]',
    statBg: 'bg-qfs-cyan/5 border-qfs-cyan/15',
  },
  purple: {
    icon: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    stat: 'text-purple-400',
    highlight: 'text-purple-400 bg-purple-500/8 border-purple-500/20',
    border: 'hover:border-purple-500/30',
    glow: 'hover:shadow-[0_0_40px_rgba(139,0,255,0.1)]',
    statBg: 'bg-purple-500/5 border-purple-500/15',
  },
  gold: {
    icon: 'text-qfs-gold bg-qfs-gold/10 border-qfs-gold/20',
    stat: 'text-qfs-gold',
    highlight: 'text-qfs-gold bg-qfs-gold/8 border-qfs-gold/20',
    border: 'hover:border-qfs-gold/30',
    glow: 'hover:shadow-[0_0_40px_rgba(255,215,0,0.08)]',
    statBg: 'bg-qfs-gold/5 border-qfs-gold/15',
  },
};

export default function QuantumAdvantage() {
  return (
    <section className="relative py-28 px-6 md:px-12 bg-qfs-navy overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-purple/30 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-cyan/20 to-transparent" />
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-qfs-purple/6 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-qfs-cyan/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <p className="text-xs font-bold tracking-widest text-qfs-purple uppercase mb-3">Technical Foundation</p>
          <h2 className="text-4xl md:text-5xl font-black text-white font-display mb-5">
            Why post-quantum security{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-qfs-purple to-qfs-cyan">
              matters right now
            </span>
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-white/50">
            Quantum computing is advancing faster than most people realize. The encryption protecting most wallets today will be breakable within a decade. We\'re already built for what\'s next.
          </p>
        </motion.div>

        {/* Stats cards row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {ADVANTAGE_STATS.map((s, i) => {
            const a = accentStyles[s.accent];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className={`glass-card rounded-2xl p-6 border border-white/8 text-center transition-all duration-300 ${a.border} ${a.glow}`}
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mx-auto mb-4 ${a.icon}`}>
                  {s.icon}
                </div>
                <p className={`text-2xl font-black font-mono mb-1 ${a.stat}`}>{s.value}</p>
                <p className="text-sm font-bold text-white mb-1">{s.label}</p>
                <p className="text-[10px] text-white/35">{s.sub}</p>
              </motion.div>
            );
          })}
        </div>

        {/* 4 advantage cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ADVANTAGE_CARDS.map((card, i) => {
            const a = accentStyles[card.accent];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`glass-card rounded-2xl p-8 border border-white/8 transition-colors duration-300 group cursor-default ${a.border}`}
              >
                <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110 ${a.icon}`}>
                  {card.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{card.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed mb-5">{card.desc}</p>
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold ${a.highlight}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  {card.highlight}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
