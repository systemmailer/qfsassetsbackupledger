import React from 'react';
import { motion } from 'framer-motion';
import {
  EmojiEventsOutlined,
  VerifiedOutlined,
  GppGoodOutlined,
  WorkspacePremiumOutlined,
  MilitaryTechOutlined,
  HistoryEduOutlined,
} from '@mui/icons-material';

const ACHIEVEMENTS = [
  {
    icon: <GppGoodOutlined style={{ fontSize: 32, color: '#ffd700' }} />,
    title: 'SOC 2 Type II Certified',
    desc: 'Independently audited for security, availability, and confidentiality by a licensed AICPA firm.',
    year: '2024',
    issuer: 'AICPA',
  },
  {
    icon: <VerifiedOutlined style={{ fontSize: 32, color: '#ffd700' }} />,
    title: 'ISO 27001 Accredited',
    desc: 'Certified to the international standard for information security management systems.',
    year: '2024',
    issuer: 'BSI Group',
  },
  {
    icon: <HistoryEduOutlined style={{ fontSize: 32, color: '#ffd700' }} />,
    title: 'NIST PQC Compliant',
    desc: 'First Web3 backup platform to implement all NIST post-quantum cryptography standards across production infrastructure.',
    year: '2024',
    issuer: 'NIST',
  },
  {
    icon: <MilitaryTechOutlined style={{ fontSize: 32, color: '#ffd700' }} />,
    title: 'FIPS 140-3 Validated',
    desc: 'Cryptographic modules validated under the Federal Information Processing Standard for security requirements.',
    year: '2024',
    issuer: 'CMVP',
  },
  {
    icon: <WorkspacePremiumOutlined style={{ fontSize: 32, color: '#ffd700' }} />,
    title: 'Best Web3 Security Platform',
    desc: 'Recognized by the Global Blockchain Security Council for innovation in decentralized asset protection.',
    year: '2024',
    issuer: 'GBSC',
  },
  {
    icon: <EmojiEventsOutlined style={{ fontSize: 32, color: '#ffd700' }} />,
    title: 'Lloyd\'s of London Insured',
    desc: '$100M asset coverage underwritten by Lloyd\'s of London — the global benchmark for specialty insurance.',
    year: '2024',
    issuer: 'Lloyd\'s',
  },
];

export default function AchievementsSection() {
  return (
    <section className="relative py-28 px-6 md:px-12 bg-qfs-bg overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-gold/30 to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-qfs-gold/4 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full border border-qfs-gold/25 bg-qfs-gold/5">
            <EmojiEventsOutlined style={{ fontSize: 14, color: '#ffd700' }} />
            <span className="text-xs font-bold text-qfs-gold tracking-widest uppercase">Awards & Certifications</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white font-display mb-4">
            Recognized for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-qfs-gold to-amber-400">
              doing it right
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-white/50">
            Independent audits and certifications from the organizations that set the standard for security and compliance.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ACHIEVEMENTS.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="glass-card rounded-2xl border border-white/8 hover:border-qfs-gold/25 transition-colors duration-300 overflow-hidden"
            >
              <div className="flex items-center justify-center h-24 bg-gradient-to-br from-qfs-gold/8 to-transparent border-b border-white/5">
                {item.icon}
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <VerifiedOutlined style={{ fontSize: 12, color: '#ffd700' }} />
                  <span className="text-[10px] font-bold text-qfs-gold uppercase tracking-wider">
                    {item.issuer} · {item.year}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white mb-2 leading-snug">{item.title}</h3>
                <p className="text-xs text-white/40 leading-relaxed">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
