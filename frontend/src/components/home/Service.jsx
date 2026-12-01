import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LockOutlined,
  AccountBalanceWalletOutlined,
  VerifiedUserOutlined,
  AccountTreeOutlined,
  CreditCardOutlined,
  StorefrontOutlined,
  CheckCircleOutline,
  HexagonOutlined,
  MemoryOutlined,
  StorageOutlined,
  PublicOutlined,
  AccessTimeOutlined,
  LinkOutlined,
  VpnKeyOutlined,
} from '@mui/icons-material';

const SERVICES = [
  {
    icon: <LockOutlined fontSize="large" />,
    title: 'Encrypted Asset Backup',
    color: '#10b981',
    desc: 'Your entire Web3 portfolio — crypto, NFTs, DeFi positions — encrypted with Kyber-1024 post-quantum algorithms and distributed across 12 global nodes. Recoverable only by you.',
    features: ['Kyber-1024 encryption', 'Multi-chain support (50+ networks)', 'Automated daily snapshots', 'One-click recovery'],
  },
  {
    icon: <AccountBalanceWalletOutlined fontSize="large" />,
    title: 'Wallet Link & Recovery',
    color: '#a855f7',
    desc: 'Connect MetaMask, Ledger, Trust Wallet, Phantom, and 200+ others to your QFS vault. If you lose access to a wallet, recover your assets through our zero-knowledge recovery protocol.',
    features: ['200+ wallet types supported', 'Seed phrase vault', 'Private key cold storage', 'Zero-knowledge recovery'],
  },
  {
    icon: <VerifiedUserOutlined fontSize="large" />,
    title: '$100M Asset Coverage',
    color: '#f59e0b',
    desc: 'Every asset in your QFS vault is covered under our $100M policy underwritten by Lloyd\'s of London. In the event of a verified breach attributable to our infrastructure, you are made whole.',
    features: ['$100M total coverage pool', 'Lloyd\'s of London underwritten', 'No deductibles on crypto loss', 'Transparent claim process'],
  },
  {
    icon: <AccountTreeOutlined fontSize="large" />,
    title: 'Multi-Chain Sync',
    color: '#00f5ff',
    desc: 'One dashboard. Every chain. QFS monitors and backs up assets across Ethereum, Bitcoin, Solana, BNB Chain, Polygon, Avalanche, Cosmos, and 40+ more networks in real time.',
    features: ['50+ blockchain networks', 'Real-time sync every 60s', 'Unified asset view', 'DeFi position tracking'],
  },
  {
    icon: <CreditCardOutlined fontSize="large" />,
    title: 'QFS Card',
    color: '#a855f7',
    desc: 'Request a virtual or physical QFS card linked to your secured vault. Use it for everyday purchases while your underlying assets remain encrypted in cold storage.',
    features: ['Virtual & physical cards', 'Linked to QFS vault', 'Global acceptance', 'Instant virtual approval'],
  },
  {
    icon: <StorefrontOutlined fontSize="large" />,
    title: 'QFS Store',
    color: '#f59e0b',
    desc: 'Access hardware security keys, premium bundles, and security accessories through our store. Pay with crypto or gift cards — all orders include a unique tracking reference.',
    features: ['Hardware security keys', 'Premium bundles', 'Crypto & gift card payment', 'Order tracking'],
  },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Create Account',     desc: 'Register and complete KYC to activate your QFS vault.',                        color: '#10b981' },
  { step: '02', title: 'Link Your Wallets',  desc: 'Connect wallets via seed phrase, keystore file, or private key.',               color: '#a855f7' },
  { step: '03', title: 'Encrypt & Shard',    desc: 'Assets are encrypted with Kyber-1024 and distributed across 12 global nodes.',  color: '#00f5ff' },
  { step: '04', title: 'Continuous Backup',  desc: 'Automated snapshots every 60 seconds — no manual action required.',             color: '#f59e0b' },
  { step: '05', title: 'Recover Anytime',    desc: 'Restore any asset at any time through our zero-knowledge recovery protocol.',   color: '#a855f7' },
];

const SPECS = [
  { icon: <MemoryOutlined style={{ fontSize: 20, color: '#10b981' }} />,       label: 'Encryption',    value: 'Kyber-1024',     sub: 'Post-quantum standard' },
  { icon: <PublicOutlined style={{ fontSize: 20, color: '#00f5ff' }} />,       label: 'Global Nodes',  value: '12 Nodes',       sub: 'Across 6 continents' },
  { icon: <StorageOutlined style={{ fontSize: 20, color: '#a855f7' }} />,      label: 'Storage',       value: 'Air-Gapped',     sub: 'Cold storage vaults' },
  { icon: <VerifiedUserOutlined style={{ fontSize: 20, color: '#f59e0b' }} />, label: 'Coverage',      value: '$100M',          sub: 'Lloyd\'s of London' },
  { icon: <AccessTimeOutlined style={{ fontSize: 20, color: '#10b981' }} />,   label: 'Backup Freq.',  value: 'Every 60s',      sub: 'Continuous snapshots' },
  { icon: <CheckCircleOutline style={{ fontSize: 20, color: '#00f5ff' }} />,   label: 'Uptime SLA',    value: '99.9%',          sub: 'Guaranteed uptime' },
  { icon: <LinkOutlined style={{ fontSize: 20, color: '#a855f7' }} />,         label: 'Networks',      value: '50+ Chains',     sub: 'All major blockchains' },
  { icon: <VpnKeyOutlined style={{ fontSize: 20, color: '#f59e0b' }} />,       label: 'Auth',          value: 'Zero-Knowledge', sub: 'No central database' },
];

export default function Service() {
  return (
    <div className="bg-qfs-bg text-white pt-20 min-h-screen">

      {/* Breadcrumb */}
      <div className="px-6 md:px-12 pb-8">
        <nav className="flex items-center gap-2 text-sm">
          <Link to="/" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">Home</Link>
          <span className="text-white/20">/</span>
          <span className="text-white/50">Services</span>
        </nav>
      </div>

      {/* Hero */}
      <section className="relative max-w-7xl mx-auto px-6 md:px-12 pb-24 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
          className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full border border-emerald-500/25 bg-emerald-500/5">
            <HexagonOutlined style={{ fontSize: 13, color: '#10b981' }} />
            <span className="text-xs font-bold text-emerald-400 tracking-widest uppercase">What We Offer</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black leading-tight mb-6 font-display">
            Everything you need to{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-qfs-cyan">
              protect and recover
            </span>
          </h1>
          <p className="text-lg text-white/50 leading-relaxed">
            From encrypted backups to insurance coverage and physical cards — every service is built around one goal: your assets stay accessible to you and inaccessible to everyone else.
          </p>
        </motion.div>
      </section>

      {/* Services grid */}
      <section className="border-t border-white/8 py-24 px-6 md:px-12 bg-qfs-navy">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="p-7 rounded-2xl border border-white/8 bg-white/3 hover:border-white/15 transition-colors duration-300 flex flex-col">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
                  style={{ background: `${s.color}15`, border: `1px solid ${s.color}30`, color: s.color }}>
                  {s.icon}
                </div>
                <h3 className="text-lg font-black text-white mb-3">{s.title}</h3>
                <p className="text-sm text-white/45 leading-relaxed mb-5 flex-1">{s.desc}</p>
                <ul className="space-y-2">
                  {s.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2.5 text-xs text-white/60">
                      <CheckCircleOutline style={{ fontSize: 14, color: s.color }} />
                      {f}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 md:px-12 border-t border-white/8">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black mb-4 font-display">
              How it{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-qfs-cyan">works</span>
            </h2>
            <p className="text-white/45 max-w-2xl mx-auto">Five steps from signup to fully backed-up assets.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {HOW_IT_WORKS.map((h, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="relative text-center p-6 rounded-2xl border border-white/8 bg-white/3">
                {i < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-2 w-4 h-px bg-gradient-to-r from-white/20 to-transparent z-10" />
                )}
                <div className="w-12 h-12 rounded-full border-2 flex items-center justify-center mx-auto mb-4 font-black font-mono text-xs"
                  style={{ borderColor: `${h.color}60`, background: `${h.color}15`, color: h.color }}>
                  {h.step}
                </div>
                <p className="text-sm font-bold text-white mb-2">{h.title}</p>
                <p className="text-xs text-white/40 leading-relaxed">{h.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Security specs */}
      <section className="py-24 px-6 md:px-12 border-t border-white/8 bg-qfs-navy">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black mb-4 font-display">
              Security{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-qfs-cyan">specifications</span>
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {SPECS.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="p-5 rounded-xl border border-white/8 bg-white/3 flex items-center gap-4">
                {s.icon}
                <div>
                  <p className="text-xs text-white/35 uppercase tracking-widest">{s.label}</p>
                  <p className="text-sm font-black text-white">{s.value}</p>
                  <p className="text-[10px] text-white/30">{s.sub}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 md:px-12 border-t border-white/8">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h2 className="text-3xl md:text-4xl font-black mb-4 font-display">Start protecting your assets today</h2>
            <p className="text-white/45 mb-8">Free to start. Setup takes under 5 minutes.</p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/register">
                <button className="px-10 py-4 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200">
                  Create Free Account
                </button>
              </Link>
              <Link to="/support">
                <button className="px-10 py-4 rounded-xl font-bold text-sm text-white border border-white/20 bg-white/5 hover:bg-white/10 transition-colors duration-200">
                  Talk to an Expert
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
