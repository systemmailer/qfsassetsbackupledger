import React from 'react';
import { motion } from 'framer-motion';
import {
  AccountBalanceWalletOutlined,
  VerifiedOutlined,
  SecurityOutlined,
  ShieldOutlined,
} from '@mui/icons-material';

const WALLETS = [
  { name: 'MetaMask', color: '#f6851b', letter: 'M' },
  { name: 'Ledger', color: '#00f5ff', letter: 'L' },
  { name: 'Trezor', color: '#1db954', letter: 'T' },
  { name: 'Phantom', color: '#ab9ff2', letter: 'P' },
  { name: 'Trust Wallet', color: '#3375bb', letter: 'TW' },
  { name: 'Coinbase Wallet', color: '#0052ff', letter: 'CB' },
  { name: 'Rainbow', color: '#ff6b6b', letter: 'R' },
  { name: 'WalletConnect', color: '#3b99fc', letter: 'WC' },
  { name: 'Exodus', color: '#8b5cf6', letter: 'EX' },
  { name: 'Atomic Wallet', color: '#00d4ff', letter: 'AW' },
  { name: 'Argent', color: '#ff875b', letter: 'AG' },
  { name: 'Zerion', color: '#2962ef', letter: 'ZR' },
];

const PARTNERS = [
  { name: 'Fireblocks', desc: 'Institutional Custody' },
  { name: 'Chainalysis', desc: 'Blockchain Analytics' },
  { name: 'Certik', desc: 'Smart Contract Audit' },
  { name: 'Quantstamp', desc: 'Security Audit' },
  { name: 'Hacken', desc: 'Cybersecurity' },
  { name: 'OpenZeppelin', desc: 'Smart Contract Security' },
];

const doubled = [...WALLETS, ...WALLETS];

export default function TrustedBySection() {
  return (
    <section className="relative py-24 px-6 md:px-12 bg-qfs-bg overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-gold/30 to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] bg-qfs-purple/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full border border-qfs-gold/25 bg-qfs-gold/5">
            <VerifiedOutlined style={{ fontSize: 14, color: '#ffd700' }} />
            <span className="text-xs font-bold text-qfs-gold tracking-widest uppercase">Trusted & Verified</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white font-display mb-4">
            Integrated with the tools{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-qfs-gold to-amber-400">
              you already use
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-white/50">
            Audited by leading security firms and compatible with 200+ wallets across every major chain.
          </p>
        </motion.div>

        {/* Partner grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-16">
          {PARTNERS.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -4, borderColor: 'rgba(255,215,0,0.3)' }}
              className="glass-card rounded-xl p-5 border border-white/8 text-center transition-all duration-300 hover:shadow-[0_0_25px_rgba(255,215,0,0.08)] cursor-default"
            >
              <div className="w-10 h-10 rounded-xl bg-qfs-gold/10 border border-qfs-gold/20 flex items-center justify-center mx-auto mb-3">
                <SecurityOutlined style={{ fontSize: 18, color: '#ffd700' }} />
              </div>
              <p className="text-sm font-bold text-white mb-1">{p.name}</p>
              <p className="text-[10px] text-white/35">{p.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-10">
          <div className="flex-1 h-px bg-white/10" />
          <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/3">
            <AccountBalanceWalletOutlined style={{ fontSize: 14, color: '#00f5ff' }} />
            <span className="text-xs font-bold text-white/50 uppercase tracking-widest">Supported Wallets</span>
          </div>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Wallet marquee */}
        <div className="overflow-hidden">
          <div className="flex animate-marquee whitespace-nowrap">
            {doubled.map((w, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.05, y: -2 }}
                className="inline-flex items-center gap-3 mx-3 px-5 py-3.5 rounded-xl glass-card border border-white/8 hover:border-qfs-cyan/25 flex-shrink-0 cursor-default transition-all duration-200"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                  style={{ backgroundColor: w.color + '33', border: `1px solid ${w.color}55` }}
                >
                  <span style={{ color: w.color }}>{w.letter[0]}</span>
                </div>
                <span className="text-sm font-semibold text-white/80 whitespace-nowrap">{w.name}</span>
                <ShieldOutlined style={{ fontSize: 14, color: '#34d399' }} />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Count */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-xs text-white/25 mt-6 font-mono"
        >
          ✓ 200+ wallets supported across all major blockchain networks
        </motion.p>
      </div>
    </section>
  );
}
