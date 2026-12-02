import React from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircleOutlined,
  CancelOutlined,
  SpeedOutlined,
  SupportAgentOutlined,
  GppGoodOutlined,
  AccountTreeOutlined,
  MonetizationOnOutlined,
  FlashOnOutlined,
} from '@mui/icons-material';

const REASONS = [
  {
    icon: <GppGoodOutlined fontSize="large" />,
    title: 'Post-Quantum Encryption',
    desc: 'We use NIST-approved post-quantum algorithms. Your backups are protected against threats that exist today and those that will emerge as quantum computing matures.',
    stat: '256-Qubit',
    statLabel: 'Key Strength',
    accent: 'cyan',
  },
  {
    icon: <SpeedOutlined fontSize="large" />,
    title: 'Fast Recovery',
    desc: 'Restore your full portfolio in under 60 seconds. Our distributed vault architecture means zero downtime and instant access when you need it most.',
    stat: '<60s',
    statLabel: 'Recovery Time',
    accent: 'purple',
  },
  {
    icon: <SupportAgentOutlined fontSize="large" />,
    title: '24/7 Human Support',
    desc: 'Real people, not bots. Our security team is available around the clock to help with backup, recovery, or any account concern.',
    stat: '24/7',
    statLabel: 'Live Support',
    accent: 'cyan',
  },
  {
    icon: <AccountTreeOutlined fontSize="large" />,
    title: 'Multi-Chain Coverage',
    desc: 'One backup covers every chain. Bitcoin, Ethereum, Solana, Cosmos, Polkadot — 50+ networks under a single encrypted vault.',
    stat: '50+',
    statLabel: 'Networks',
    accent: 'gold',
  },
  {
    icon: <MonetizationOnOutlined fontSize="large" />,
    title: '$100M Asset Coverage',
    desc: 'Industry-leading coverage underwritten by Lloyd\'s of London. If something goes wrong on our end, you\'re fully covered.',
    stat: '$100M',
    statLabel: 'Coverage',
    accent: 'gold',
  },
  {
    icon: <FlashOnOutlined fontSize="large" />,
    title: 'Zero-Knowledge Architecture',
    desc: 'We cannot access your data — by design. Our zero-knowledge system ensures complete privacy. Your keys, your assets, your control.',
    stat: 'ZK-Proof',
    statLabel: 'Privacy',
    accent: 'purple',
  },
];

const COMPARISON = [
  { feature: 'Post-Quantum Encryption', us: true, others: false },
  { feature: '$100M Insurance Coverage', us: true, others: false },
  { feature: 'Zero-Knowledge Architecture', us: true, others: false },
  { feature: 'Multi-Chain (50+ Networks)', us: true, others: true },
  { feature: '24/7 Human Support', us: true, others: false },
  { feature: 'Instant Recovery (<60s)', us: true, others: false },
  { feature: 'On-Chain Backup Verification', us: true, others: false },
  { feature: 'NIST PQC Certified', us: true, others: false },
];

const accentStyles = {
  cyan: {
    icon: 'text-qfs-cyan bg-qfs-cyan/10 border-qfs-cyan/20',
    stat: 'text-qfs-cyan',
    border: 'hover:border-qfs-cyan/30',
    glow: 'hover:shadow-[0_0_35px_rgba(0,245,255,0.1)]',
  },
  purple: {
    icon: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    stat: 'text-purple-400',
    border: 'hover:border-purple-500/30',
    glow: 'hover:shadow-[0_0_35px_rgba(139,0,255,0.1)]',
  },
  gold: {
    icon: 'text-qfs-gold bg-qfs-gold/10 border-qfs-gold/20',
    stat: 'text-qfs-gold',
    border: 'hover:border-qfs-gold/30',
    glow: 'hover:shadow-[0_0_35px_rgba(255,215,0,0.08)]',
  },
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09 } },
};
const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55 } },
};

export default function WhyChooseUs() {
  return (
    <section className="relative py-28 px-6 md:px-12 bg-qfs-navy overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-purple/30 to-transparent" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-qfs-purple/6 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-qfs-cyan/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <p className="text-xs font-bold tracking-widest text-qfs-purple uppercase mb-3">Why QFS Assets Backup Ledger</p>
          <h2 className="text-4xl md:text-5xl font-black text-white font-display mb-5">
            Built differently,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-qfs-purple to-qfs-cyan">
              for a reason
            </span>
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-white/50">
            We made specific technical choices that most platforms skip. Here\'s what that means for your assets.
          </p>
        </motion.div>

        {/* Reason cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-20"
        >
          {REASONS.map((r, i) => {
            const a = accentStyles[r.accent];
            return (
              <motion.div
                key={i}
                variants={cardVariants}
                className={`glass-card rounded-2xl p-7 border border-white/8 transition-colors duration-300 group cursor-default ${a.border}`}
              >
                <div className="flex items-start justify-between mb-5">
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${a.icon}`}>
                    {r.icon}
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-black font-mono ${a.stat}`}>{r.stat}</p>
                    <p className="text-[10px] text-white/35 uppercase tracking-wider">{r.statLabel}</p>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white mb-3">{r.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{r.desc}</p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Comparison table */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="glass-card rounded-2xl border border-white/10 overflow-hidden"
        >
          {/* Table header */}
          <div className="grid grid-cols-3 px-6 py-4 border-b border-white/10 bg-white/3">
            <p className="text-sm font-bold text-white/60">Feature</p>
            <p className="text-sm font-bold text-qfs-cyan text-center">WEB3 QFS</p>
            <p className="text-sm font-bold text-white/40 text-center">Others</p>
          </div>
          {COMPARISON.map((row, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className={`grid grid-cols-3 px-6 py-4 border-b border-white/5 last:border-0 ${i % 2 === 0 ? 'bg-white/[0.01]' : ''} hover:bg-white/3 transition-colors duration-200`}
            >
              <p className="text-sm text-white/70">{row.feature}</p>
              <div className="flex justify-center">
                {row.us
                  ? <CheckCircleOutlined style={{ color: '#00f5ff', fontSize: 20 }} />
                  : <CancelOutlined style={{ color: '#f87171', fontSize: 20 }} />
                }
              </div>
              <div className="flex justify-center">
                {row.others
                  ? <CheckCircleOutlined style={{ color: '#34d399', fontSize: 20 }} />
                  : <CancelOutlined style={{ color: '#f87171', fontSize: 20 }} />
                }
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
