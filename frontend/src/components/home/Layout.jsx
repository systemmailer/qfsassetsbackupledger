import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { VerifiedUserOutlined } from '@mui/icons-material';
import HeroSection from './pages/HeroSection';
import TrustBar from './pages/TrustBar';
import Web3Section from './pages/Web3Section';
import FeaturesSection from './pages/FeaturesSection';
import TrustedBySection from './pages/TrustedBySection';
import WhyChooseUs from './pages/WhyChooseUs';
import MarketPrices from './pages/MarketPrices';
import WalletMarquee from './pages/WalletMarquee';
import QFSSystemSection from './pages/QFSSystemSection';
import QuantumAdvantage from './pages/QuantumAdvantage';
import SecuritySection from './pages/SecuritySection';
import AchievementsSection from './pages/AchievementsSection';

const Layout = () => {
  return (
    <div className="bg-qfs-bg min-h-screen">
      {/* 1. Hero — full viewport, particle canvas, live ticker, CTAs */}
      <HeroSection />

      {/* 2. Trust bar — quick stats strip */}
      <TrustBar />

      {/* 3. Web3 ecosystem — 6 pillar cards */}
      <Web3Section />

      {/* 4. Core features — 4 glassmorphic cards */}
      <FeaturesSection />

      {/* 5. Trusted by partners + supported wallets marquee */}
      <TrustedBySection />

      {/* 6. Why choose us — 6 reason cards + comparison table */}
      <WhyChooseUs />

      {/* 7. Live market prices — CoinGecko data with sparklines */}
      <MarketPrices />

      {/* 8. Wallet address marquee — live vault activity */}
      <WalletMarquee />

      {/* 9. QFS System — explained with stats + 4 topic cards + flow diagram */}
      <QFSSystemSection />

      {/* 10. Quantum Advantage — stats cards + 4 deep-dive cards */}
      <QuantumAdvantage />

      {/* 11. Security & Technology — compliance + tech cards */}
      <SecuritySection />

      {/* 12. Achievements — upload + preview */}
      <AchievementsSection />

      {/* 13. Final CTA band */}
      <CtaBand />
    </div>
  );
};

function CtaBand() {
  return (
    <section className="relative py-24 px-6 md:px-12 overflow-hidden bg-qfs-navy">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative max-w-3xl mx-auto text-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-full border border-emerald-500/30 bg-emerald-500/5">
          <VerifiedUserOutlined style={{ fontSize: 14, color: '#10b981' }} />
          <span className="text-xs font-bold text-emerald-400 tracking-widest uppercase">
            $100M Coverage · Audited & Verified
          </span>
        </div>

        <h2 className="text-4xl md:text-5xl font-black text-white font-display mb-5">
          Start protecting your assets{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-qfs-cyan">
            today, not tomorrow
          </span>
        </h2>
        <p className="text-lg text-white/55 mb-10">
          Over 48,600 users have already secured their portfolios with QFS Assets Backup Ledger. Setup is free and takes under 5 minutes.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/register">
            <button className="px-10 py-4 font-bold text-white rounded-xl bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200 text-sm">
              Create Free Account
            </button>
          </Link>
          <Link to="/about">
            <button className="px-10 py-4 font-bold text-white rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 transition-colors duration-200 text-sm">
              Learn How It Works
            </button>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

export default Layout;
