import React from 'react';
import { motion } from 'framer-motion';
import MemoryOutlinedIcon from '@mui/icons-material/MemoryOutlined';
import VpnKeyOutlinedIcon from '@mui/icons-material/VpnKeyOutlined';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';

const TECH_CARDS = [
  {
    icon: <MemoryOutlinedIcon style={{ fontSize: 28, color: '#00f5ff' }} />,
    title: 'QFS Encrypted Ledger',
    desc: 'Every backup is recorded on a quantum-encrypted distributed ledger. Entries are cryptographically signed and immutable — any unauthorized change is detected and flagged immediately.',
    stats: [{ label: 'Encryption', val: '256-Qubit' }, { label: 'Latency', val: '<1ms' }],
  },
  {
    icon: <VpnKeyOutlinedIcon style={{ fontSize: 28, color: '#00f5ff' }} />,
    title: 'Post-Quantum Cryptography',
    desc: 'We implement NIST-approved post-quantum algorithms (CRYSTALS-Kyber, CRYSTALS-Dilithium) that protect your assets against both classical supercomputers and future quantum computers.',
    stats: [{ label: 'Algorithm', val: 'Kyber-1024' }, { label: 'Key Size', val: '4096-bit' }],
  },
  {
    icon: <StorageOutlinedIcon style={{ fontSize: 28, color: '#00f5ff' }} />,
    title: 'Distributed Vault Architecture',
    desc: 'Your backup is sharded across 12 geographically distributed nodes using Shamir\'s Secret Sharing. No single node holds enough data to reconstruct your assets — true zero-knowledge storage.',
    stats: [{ label: 'Nodes', val: '12 Global' }, { label: 'Threshold', val: '7-of-12' }],
  },
];

export default function SecuritySection() {
  return (
    <section className="relative py-28 px-6 md:px-12 bg-qfs-bg overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-qfs-cyan/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-qfs-purple/8 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left — text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-xs font-bold tracking-widest text-qfs-cyan uppercase mb-4">
              Security & Technology
            </p>
            <h2 className="text-4xl md:text-5xl font-black text-white font-display mb-6 leading-tight">
              How we keep your{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-qfs-cyan to-qfs-purple">
                backup secure
              </span>
            </h2>
            <p className="text-lg text-white/55 mb-8 leading-relaxed">
              We didn\'t layer encryption on top of an existing system. We built the security model from scratch using quantum-resistant protocols that will hold up as the threat landscape evolves.
            </p>

            {/* Compliance badges */}
            <div className="flex flex-wrap gap-3">
              {['SOC 2 Type II', 'ISO 27001', 'FIPS 140-3', 'NIST PQC'].map((badge, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="px-3 py-1.5 text-xs font-bold text-qfs-gold border border-qfs-gold/30 rounded-full bg-qfs-gold/5"
                >
                  {badge}
                </motion.span>
              ))}
            </div>
          </motion.div>

          {/* Right — tech cards */}
          <div className="space-y-4">
            {TECH_CARDS.map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                whileHover={{ x: 4 }}
                className="glass-card rounded-2xl p-6 border border-white/8 hover:border-qfs-cyan/25 transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,245,255,0.08)]"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">{card.icon}</div>
                  <div className="flex-1">
                    <h3 className="text-base font-bold text-white mb-2">{card.title}</h3>
                    <p className="text-sm text-white/50 leading-relaxed mb-4">{card.desc}</p>
                    <div className="flex gap-4">
                      {card.stats.map((s, j) => (
                        <div key={j} className="px-3 py-1.5 rounded-lg bg-qfs-cyan/8 border border-qfs-cyan/15">
                          <p className="text-[10px] text-white/40">{s.label}</p>
                          <p className="text-xs font-bold text-qfs-cyan font-mono">{s.val}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
