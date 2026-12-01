import React from 'react';
import { motion } from 'framer-motion';
import {
  HubOutlined,
  LockOutlined,
  AccountBalanceWalletOutlined,
  SwapHorizOutlined,
  VerifiedUserOutlined,
  PublicOutlined,
  LayersOutlined,
  AutoAwesomeOutlined,
} from '@mui/icons-material';

const WEB3_PILLARS = [
  {
    icon: <HubOutlined fontSize="large" />,
    title: 'Decentralized Infrastructure',
    desc: 'No central authority controls your assets. Your backup lives on a trustless, permissionless network of quantum nodes — censorship-resistant by design.',
    accent: 'cyan',
  },
  {
    icon: <LockOutlined fontSize="large" />,
    title: 'Self-Sovereign Security',
    desc: 'You own your keys, you own your assets. Our zero-knowledge architecture means even we cannot access your data — true self-custody with institutional-grade backup.',
    accent: 'purple',
  },
  {
    icon: <AccountBalanceWalletOutlined fontSize="large" />,
    title: 'Universal Wallet Support',
    desc: 'Compatible with MetaMask, Ledger, Trezor, Phantom, Trust Wallet, and 200+ wallets. Backup any wallet, any chain, any asset — all in one quantum vault.',
    accent: 'cyan',
  },
  {
    icon: <SwapHorizOutlined fontSize="large" />,
    title: 'Cross-Chain Interoperability',
    desc: 'Seamlessly manage assets across EVM chains, Solana, Cosmos, Polkadot, and more. Our unified backup layer abstracts chain complexity into one secure interface.',
    accent: 'purple',
  },
  {
    icon: <VerifiedUserOutlined fontSize="large" />,
    title: 'On-Chain Verification',
    desc: 'Every backup event is cryptographically signed and anchored to the blockchain. Immutable proof of your backup history — verifiable by anyone, tampered by none.',
    accent: 'gold',
  },
  {
    icon: <PublicOutlined fontSize="large" />,
    title: 'Global Node Network',
    desc: '12 geographically distributed nodes across 6 continents ensure your backup is always accessible, always redundant, and always protected from regional outages.',
    accent: 'cyan',
  },
];

const accentStyles = {
  cyan: {
    icon: 'text-qfs-cyan bg-qfs-cyan/10 border-qfs-cyan/20',
    border: 'hover:border-qfs-cyan/30',
    glow: 'hover:shadow-[0_0_35px_rgba(0,245,255,0.1)]',
    num: 'text-qfs-cyan',
  },
  purple: {
    icon: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    border: 'hover:border-purple-500/30',
    glow: 'hover:shadow-[0_0_35px_rgba(139,0,255,0.1)]',
    num: 'text-purple-400',
  },
  gold: {
    icon: 'text-qfs-gold bg-qfs-gold/10 border-qfs-gold/20',
    border: 'hover:border-qfs-gold/30',
    glow: 'hover:shadow-[0_0_35px_rgba(255,215,0,0.08)]',
    num: 'text-qfs-gold',
  },
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function Web3Section() {
  return (
    <section className="relative py-28 px-6 md:px-12 bg-qfs-navy overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-cyan/25 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-purple/25 to-transparent" />
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-qfs-cyan/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/3 left-0 w-[400px] h-[400px] bg-qfs-purple/8 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full border border-qfs-cyan/25 bg-qfs-cyan/5">
            <AutoAwesomeOutlined style={{ fontSize: 14, color: '#00f5ff' }} />
            <span className="text-xs font-bold text-qfs-cyan tracking-widest uppercase">Web3 Native</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white font-display mb-5">
            How we built{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-qfs-cyan via-blue-400 to-qfs-purple">
              the backup layer for Web3
            </span>
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-white/50 leading-relaxed">
            Every protocol and integration was designed with one goal: give you full control over your digital assets, with no single point of failure.
          </p>
        </motion.div>

        {/* Animated divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-px bg-gradient-to-r from-transparent via-qfs-cyan/40 to-transparent mb-16 origin-left"
        />

        {/* Cards grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {WEB3_PILLARS.map((pillar, i) => {
            const a = accentStyles[pillar.accent];
            return (
              <motion.div
                key={i}
                variants={cardVariants}
                className={`relative glass-card rounded-2xl p-7 border border-white/8 transition-colors duration-300 group cursor-default ${a.border}`}
              >
                {/* Number watermark */}
                <span className={`absolute top-5 right-6 text-5xl font-black opacity-5 ${a.num} select-none`}>
                  {String(i + 1).padStart(2, '0')}
                </span>

                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110 ${a.icon}`}>
                  {pillar.icon}
                </div>
                <h3 className="text-lg font-bold text-white mb-3">{pillar.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{pillar.desc}</p>

                {/* Bottom accent line on hover */}
                <div className={`absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-transparent ${pillar.accent === 'cyan' ? 'via-qfs-cyan/50' : pillar.accent === 'purple' ? 'via-purple-500/50' : 'via-qfs-gold/50'} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom ecosystem strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-16 flex flex-wrap items-center justify-center gap-3"
        >
          <span className="text-xs text-white/30 mr-2">Powered by:</span>
          {['Ethereum', 'Solana', 'Polkadot', 'Cosmos', 'Avalanche', 'BNB Chain', 'Polygon', 'Arbitrum'].map((chain, i) => (
            <span key={i} className="px-3 py-1.5 text-xs font-semibold text-white/50 border border-white/10 rounded-full bg-white/3 hover:border-qfs-cyan/30 hover:text-qfs-cyan transition-all duration-200 cursor-default">
              {chain}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
