import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldOutlined,
  MemoryOutlined,
  VerifiedUserOutlined,
  PublicOutlined,
  HexagonOutlined,
  LockOutlined,
} from '@mui/icons-material';

const MILESTONES = [
  { year: '2018', event: 'Core research into quantum-resistant cryptography for digital asset storage begins.' },
  { year: '2020', event: 'First encrypted cold storage vault deployed across 3 geographically distributed nodes.' },
  { year: '2021', event: 'Multi-node network expanded to 12 global locations. $1B in assets under backup.' },
  { year: '2022', event: 'Multi-chain backup launched — 50+ blockchain networks supported from a single vault.' },
  { year: '2023', event: '$100M insurance coverage secured with Lloyd\'s of London. SOC 2 Type II certified.' },
  { year: '2024', event: '48,600+ active users. NIST PQC compliance achieved across all production systems.' },
];

const VALUES = [
  {
    icon: <ShieldOutlined />,
    title: 'Security by default',
    desc: 'Every feature starts with a security review. We don\'t ship convenience at the cost of protection.',
  },
  {
    icon: <MemoryOutlined />,
    title: 'Post-quantum ready',
    desc: 'We use NIST-approved post-quantum algorithms today — not as a future roadmap item.',
  },
  {
    icon: <VerifiedUserOutlined />,
    title: 'Verifiable transparency',
    desc: 'Every backup operation is on-chain verifiable. You can audit your asset protection at any time.',
  },
  {
    icon: <PublicOutlined />,
    title: 'No single point of failure',
    desc: '12 nodes across 6 continents. Your assets are never dependent on one server, one region, or one team.',
  },
];

export default function About() {
  return (
    <div className="bg-qfs-bg text-white pt-20 min-h-screen">

      {/* Breadcrumb */}
      <div className="px-6 md:px-12 pb-8">
        <nav className="flex items-center gap-2 text-sm">
          <Link to="/" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">Home</Link>
          <span className="text-white/20">/</span>
          <span className="text-white/50">About</span>
        </nav>
      </div>

      {/* Hero */}
      <section className="relative max-w-7xl mx-auto px-6 md:px-12 pb-24 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full border border-emerald-500/25 bg-emerald-500/5">
              <HexagonOutlined style={{ fontSize: 13, color: '#10b981' }} />
              <span className="text-xs font-bold text-emerald-400 tracking-widest uppercase">Our Mission</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black leading-tight mb-6 font-display">
              Built to keep your assets<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-qfs-cyan">
                accessible and recoverable
              </span>
            </h1>
            <p className="text-lg text-white/55 leading-relaxed mb-8">
              QFS Assets Backup Ledger was built on a straightforward premise: people who hold digital assets deserve a reliable, transparent way to back them up and recover them. We built the infrastructure to make that possible — encrypted, distributed, and verifiable.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register">
                <button className="px-7 py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200">
                  Get Started Free
                </button>
              </Link>
              <Link to="/service">
                <button className="px-7 py-3.5 rounded-xl font-bold text-sm text-white border border-white/20 bg-white/5 hover:bg-white/10 transition-colors duration-200">
                  See Our Services
                </button>
              </Link>
            </div>
          </motion.div>

          {/* Stats card */}
          <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
            <div className="relative rounded-2xl border border-white/10 bg-white/3 p-8 backdrop-blur-sm">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-emerald-500/5 to-qfs-cyan/5 pointer-events-none" />
              <div className="grid grid-cols-2 gap-6 relative">
                {[
                  { value: '48,600+', label: 'Active Users',        color: 'text-emerald-400' },
                  { value: '$2.4B+',  label: 'Assets Under Backup', color: 'text-qfs-cyan' },
                  { value: '99.9%',   label: 'Uptime',              color: 'text-emerald-400' },
                  { value: '100%',    label: 'Recovery Success',    color: 'text-amber-400' },
                ].map((s, i) => (
                  <div key={i} className="text-center p-4 rounded-xl bg-white/3 border border-white/8">
                    <p className={`text-3xl font-black font-mono ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-white/40 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex items-center gap-3 p-4 rounded-xl bg-emerald-500/8 border border-emerald-500/20">
                <LockOutlined style={{ fontSize: 18, color: '#10b981' }} />
                <div>
                  <p className="text-sm font-bold text-emerald-400">$100M Coverage Included</p>
                  <p className="text-xs text-white/40">Underwritten by Lloyd's of London</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="border-t border-white/8 py-24 px-6 md:px-12 bg-qfs-navy">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black mb-4 font-display">
              What we{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-qfs-cyan">
                stand for
              </span>
            </h2>
            <p className="text-white/45 max-w-2xl mx-auto">
              These aren't marketing values. They're the constraints we design every system around.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl border border-white/8 bg-white/3 hover:border-emerald-500/25 transition-colors duration-300">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                  {v.icon}
                </div>
                <h3 className="text-base font-bold text-white mb-2">{v.title}</h3>
                <p className="text-sm text-white/45 leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-24 px-6 md:px-12 border-t border-white/8">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black mb-4 font-display">
              How we got{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-qfs-cyan">here</span>
            </h2>
            <p className="text-white/45 max-w-xl mx-auto">Six years of focused work on one problem.</p>
          </motion.div>
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-500/40 via-qfs-cyan/30 to-transparent" />
            <div className="space-y-8">
              {MILESTONES.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-6 pl-14 relative">
                  <div className="absolute left-0 w-12 h-12 rounded-full border-2 border-emerald-500/50 bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] font-black text-emerald-400 font-mono">{m.year}</span>
                  </div>
                  <div className="pt-2.5">
                    <p className="text-sm text-white/70 leading-relaxed">{m.event}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 md:px-12 border-t border-white/8 bg-qfs-navy">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h2 className="text-3xl md:text-4xl font-black mb-4 font-display">
              Ready to back up your assets?
            </h2>
            <p className="text-white/45 mb-8">
              Free to start. Takes under 5 minutes. Your assets stay yours.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/register">
                <button className="px-10 py-4 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200">
                  Create Free Account
                </button>
              </Link>
              <Link to="/support">
                <button className="px-10 py-4 rounded-xl font-bold text-sm text-white border border-white/20 bg-white/5 hover:bg-white/10 transition-colors duration-200">
                  Talk to the Team
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
