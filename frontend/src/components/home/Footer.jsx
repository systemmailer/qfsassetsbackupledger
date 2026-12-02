import React from 'react';
import { Link } from 'react-router-dom';
import {
  EmailOutlined,
  LockOutlined,
  WarningAmberOutlined,
  X,
  LinkedIn,
  Telegram,
  GitHub,
  VerifiedUserOutlined,
} from '@mui/icons-material';

const NAV_COLS = [
  {
    heading: 'Platform',
    links: [
      { to: '/about', label: 'About Us' },
      { to: '/services', label: 'Security Features' },
      { to: '/support', label: 'Help Center' },
      { to: '/user', label: 'Dashboard' },
    ],
  },
  {
    heading: 'Get Started',
    links: [
      { to: '/auth/user/login', label: 'Sign In' },
      { to: '/register', label: 'Create Account' },
      { to: '/support', label: '24/7 Support' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { to: '/privacy-policy', label: 'Privacy Policy' },
      { to: '/terms', label: 'Terms of Service' },
      { to: '/compliance', label: 'Compliance' },
      { to: '/risk-disclosure', label: 'Risk Disclosure' },
    ],
  },
];

const SOCIALS = [
  { icon: <X fontSize="small" />, href: '#', label: 'X (Twitter)' },
  { icon: <Telegram fontSize="small" />, href: '#', label: 'Telegram' },
  { icon: <LinkedIn fontSize="small" />, href: '#', label: 'LinkedIn' },
  { icon: <GitHub fontSize="small" />, href: '#', label: 'GitHub' },
];

const BADGES = ['SOC 2 Type II', 'ISO 27001', 'FIPS 140-3', '$100M Covered'];

const Footer = () => {
  return (
    <footer className="border-t bg-qfs-navy border-white/10">
      <div className="h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />

      <div className="px-6 pt-16 pb-8 mx-auto max-w-7xl md:px-12">

        {/* Main grid */}
        <div className="grid grid-cols-1 gap-10 pb-12 border-b md:grid-cols-2 lg:grid-cols-5 border-white/10">

          {/* Brand — spans 2 cols */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="flex items-center justify-center overflow-hidden border w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-qfs-cyan/20 border-white/10">
                <img src="/qfslogo.png" alt="QFS Assets Backup Ledger" className="object-contain size-full" />
              </div>
              <div>
                <p className="text-sm font-black text-white">QFS Assets Backup Ledger</p>
                <p className="text-[10px] text-white/30 font-mono">Web3 Asset Backup</p>
              </div>
            </div>

            <p className="max-w-sm mb-6 text-sm leading-relaxed text-white/40">
              Encrypted, multi-chain asset backup with $100M coverage and one-click recovery. Built for people who take their digital assets seriously.
            </p>

            {/* Compliance badges */}
            <div className="flex flex-wrap gap-2 mb-6">
              {BADGES.map((b, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/25 bg-emerald-500/5 px-2.5 py-1 rounded-full">
                  <VerifiedUserOutlined style={{ fontSize: 10 }} />
                  {b}
                </span>
              ))}
            </div>

            {/* Socials */}
            <div className="flex items-center gap-2">
              {SOCIALS.map(({ icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex items-center justify-center w-8 h-8 transition-colors duration-200 border rounded-lg border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-white/40 hover:text-white"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Nav columns */}
          {NAV_COLS.map(({ heading, links }) => (
            <div key={heading}>
              <h4 className="mb-5 text-xs font-bold tracking-widest uppercase text-white/50">{heading}</h4>
              <div className="space-y-3">
                {links.map(({ to, label }) => (
                  <Link
                    key={to}
                    to={to}
                    className="block text-sm transition-colors duration-200 text-white/40 hover:text-emerald-400"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Risk disclosure */}
        <div className="py-6 border-b border-white/10">
          <div className="flex items-start gap-3 p-4 border bg-amber-500/5 border-amber-500/15 rounded-xl">
            <WarningAmberOutlined style={{ fontSize: 16, color: '#f59e0b', flexShrink: 0, marginTop: 1 }} />
            <p className="text-xs leading-relaxed text-white/35">
              <span className="font-semibold text-amber-400">Risk Disclosure: </span>
              Digital asset backup involves inherent risks. Past performance does not guarantee future protection. Always keep personal copies of your seed phrases and private keys. QFS Assets Backup Ledger is not a custodial service and does not hold your assets.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 pt-6 md:flex-row">
          <div className="flex flex-wrap items-center gap-5 text-xs text-white/30">
            <a
              href="mailto:support@qfsassetsbackupledger.com"
              className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors duration-200"
            >
              <EmailOutlined style={{ fontSize: 14 }} />
              support@qfsassetsbackupledger.com
            </a>
            <span className="flex items-center gap-1.5">
              <LockOutlined style={{ fontSize: 14 }} />
              256-bit encrypted
            </span>
          </div>
          <p className="font-mono text-xs text-white/20">
            © {new Date().getFullYear()} QFS Assets Backup Ledger. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
