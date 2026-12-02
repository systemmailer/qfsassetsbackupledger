import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  MemoryOutlined,
  NetworkCheckOutlined,
  LockPersonOutlined,
  BalanceOutlined,
  TimelineOutlined,
  HexagonOutlined,
} from '@mui/icons-material';

function CountUp({ target, format, duration = 2000 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, target, duration]);

  return <span ref={ref}>{format ? format(count) : count.toLocaleString()}</span>;
}

const STATS = [
  {
    label: 'Assets Secured',
    target: 24,
    format: v => `$${(v / 10).toFixed(1)}B+`,
  },
  {
    label: 'Backup Operations',
    target: 48600,
    format: v => v.toLocaleString() + '+',
  },
  {
    label: 'Uptime Guarantee',
    target: 999,
    format: v => (v / 10).toFixed(1) + '%',
  },
  {
    label: 'Recovery Success',
    target: 100,
    format: v => v + '%',
  },
];

const QFS_CARDS = [
  {
    icon: <MemoryOutlined fontSize="large" />,
    title: 'Distributed Ledger Layer',
    desc: 'Every backup event is recorded on a quantum-encrypted distributed ledger. Each entry is cryptographically signed — any tampering attempt is detected immediately and triggers an alert.',
    tags: ['Immutable Records', 'Tamper Detection'],
    accent: 'cyan',
  },
  {
    icon: <NetworkCheckOutlined fontSize="large" />,
    title: 'Self-Healing Node Network',
    desc: 'Our 12 globally distributed nodes form a self-healing topology. If any node goes offline, the network reroutes automatically — your backup stays accessible with no single point of failure.',
    tags: ['Self-Healing', '12 Global Nodes'],
    accent: 'purple',
  },
  {
    icon: <LockPersonOutlined fontSize="large" />,
    title: 'Decentralized Identity',
    desc: 'Your access is controlled by a quantum-resistant decentralized identifier (DID). No email, no password, no central database — account takeovers become structurally impossible.',
    tags: ['DID Standard', 'Zero-Knowledge'],
    accent: 'cyan',
  },
  {
    icon: <BalanceOutlined fontSize="large" />,
    title: 'Built-In Compliance',
    desc: 'Compliant with FATF Travel Rule, MiCA, and global AML/KYC frameworks without compromising your privacy. Prove compliance to regulators without exposing sensitive asset details.',
    tags: ['FATF Compliant', 'MiCA Ready'],
    accent: 'gold',
  },
];

const accentStyles = {
  cyan: {
    icon: 'text-qfs-cyan bg-qfs-cyan/10 border-qfs-cyan/20',
    tag: 'bg-qfs-cyan/10 text-qfs-cyan border-qfs-cyan/20',
    border: 'hover:border-qfs-cyan/30',
    glow: 'hover:shadow-[0_0_40px_rgba(0,245,255,0.1)]',
  },
  purple: {
    icon: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    tag: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    border: 'hover:border-purple-500/30',
    glow: 'hover:shadow-[0_0_40px_rgba(139,0,255,0.1)]',
  },
  gold: {
    icon: 'text-qfs-gold bg-qfs-gold/10 border-qfs-gold/20',
    tag: 'bg-qfs-gold/10 text-qfs-gold border-qfs-gold/20',
    border: 'hover:border-qfs-gold/30',
    glow: 'hover:shadow-[0_0_40px_rgba(255,215,0,0.08)]',
  },
};

const FLOW_STEPS = [
  { step: '01', label: 'Asset Detection', sub: 'Wallet scan', color: 'cyan' },
  { step: '02', label: 'Quantum Encrypt', sub: 'Kyber-1024', color: 'purple' },
  { step: '03', label: 'Shard & Distribute', sub: '12 nodes', color: 'cyan' },
  { step: '04', label: 'On-Chain Anchor', sub: 'Immutable proof', color: 'gold' },
  { step: '05', label: 'Verify & Confirm', sub: 'ZK-proof', color: 'purple' },
];

const stepColorMap = {
  cyan: 'border-qfs-cyan/50 bg-qfs-cyan/10 text-qfs-cyan',
  purple: 'border-purple-400/50 bg-purple-400/10 text-purple-400',
  gold: 'border-qfs-gold/50 bg-qfs-gold/10 text-qfs-gold',
};

export default function QFSSystemSection() {
  return (
    <section className="relative py-28 px-6 md:px-12 bg-qfs-bg overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-cyan/30 to-transparent" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-qfs-cyan/4 rounded-full blur-[180px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full border border-qfs-cyan/25 bg-qfs-cyan/5">
            <HexagonOutlined style={{ fontSize: 14, color: '#00f5ff' }} />
            <span className="text-xs font-bold text-qfs-cyan tracking-widest uppercase">QFS Technology</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white font-display mb-5">
            How the QFS{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-qfs-cyan to-qfs-purple">
              backup system works
            </span>
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-white/50 leading-relaxed">
            QFS Assets Backup Ledger isn\'t a blockchain — it\'s a quantum-secured infrastructure layer that sits on top of existing chains, adding a recoverable backup without changing how you hold assets.
          </p>
        </motion.div>

        {/* Animated stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/8 rounded-2xl overflow-hidden mb-16 border border-white/10">
          {STATS.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-qfs-bg/80 hover:bg-white/3 transition-colors duration-300 px-8 py-10 text-center"
            >
              <p className="text-3xl md:text-4xl font-black text-white mb-2 font-mono">
                <CountUp target={s.target} format={s.format} />
              </p>
              <p className="text-xs text-white/40 uppercase tracking-widest">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* 4 QFS topic cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {QFS_CARDS.map((card, i) => {
            const a = accentStyles[card.accent];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`glass-card rounded-2xl p-8 border border-white/8 transition-colors duration-300 group cursor-default ${a.border}`}
              >
                <div className="flex items-start gap-5">
                  <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 ${a.icon}`}>
                    {card.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-3">{card.title}</h3>
                    <p className="text-sm text-white/50 leading-relaxed mb-5">{card.desc}</p>
                    <div className="flex flex-wrap gap-2">
                      {card.tags.map((tag, j) => (
                        <span key={j} className={`text-xs font-semibold px-3 py-1 rounded-full border ${a.tag}`}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* QFS flow diagram */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-16 glass-card rounded-2xl border border-white/10 p-8"
        >
          <div className="flex items-center gap-3 mb-8">
            <TimelineOutlined style={{ color: '#00f5ff', fontSize: 20 }} />
            <p className="text-sm font-bold text-white">QFS Backup Flow</p>
            <span className="ml-auto flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-qfs-cyan animate-pulse" />
              <span className="text-xs text-qfs-cyan font-mono">Live</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {FLOW_STEPS.map((step, i, arr) => (
              <React.Fragment key={i}>
                <div className="flex flex-col items-center text-center min-w-[80px]">
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.2 + i * 0.1 }}
                    className={`w-12 h-12 rounded-full border-2 flex items-center justify-center mb-2 ${stepColorMap[step.color]}`}
                  >
                    <span className="text-xs font-black font-mono">{step.step}</span>
                  </motion.div>
                  <p className="text-xs font-bold text-white">{step.label}</p>
                  <p className="text-[10px] text-white/35">{step.sub}</p>
                </div>
                {i < arr.length - 1 && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                    className="flex-1 h-px bg-gradient-to-r from-qfs-cyan/30 to-qfs-purple/30 origin-left hidden md:block"
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  );
}
