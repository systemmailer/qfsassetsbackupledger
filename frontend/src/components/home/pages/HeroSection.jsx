import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import LoginIcon from '@mui/icons-material/Login';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';

const TICKER_COINS = [
  { id: 'bitcoin', symbol: 'BTC' },
  { id: 'ethereum', symbol: 'ETH' },
  { id: 'binancecoin', symbol: 'BNB' },
  { id: 'solana', symbol: 'SOL' },
  { id: 'ripple', symbol: 'XRP' },
  { id: 'cardano', symbol: 'ADA' },
  { id: 'dogecoin', symbol: 'DOGE' },
  { id: 'tron', symbol: 'TRX' },
  { id: 'polkadot', symbol: 'DOT' },
  { id: 'chainlink', symbol: 'LINK' },
];

function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.5 + 0.2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0,245,255,${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw particles
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,245,255,${p.alpha})`;
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      });

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}

function LiveTicker() {
  const [prices, setPrices] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const ids = TICKER_COINS.map(c => c.id).join(',');
        const res = await axios.get(
          `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
        );
        setPrices(res.data);
      } catch { /* silent */ }
    };
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  const items = TICKER_COINS.map(c => ({
    ...c,
    price: prices[c.id]?.usd,
    change: prices[c.id]?.usd_24h_change,
  }));
  const doubled = [...items, ...items];

  return (
    <div className="overflow-hidden border-b border-white/10 bg-black/40 backdrop-blur-sm">
      <div className="flex animate-ticker whitespace-nowrap">
        {doubled.map((coin, i) => {
          const isPos = (coin.change || 0) >= 0;
          return (
            <div key={i} className="inline-flex items-center gap-2 px-6 py-2.5 border-r border-white/10 flex-shrink-0">
              <span className="font-mono text-xs font-bold text-white/90">{coin.symbol}</span>
              <span className="font-mono text-xs text-white/60">
                {coin.price
                  ? `$${coin.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: coin.price < 1 ? 4 : 2 })}`
                  : '—'}
              </span>
              {coin.change !== undefined && (
                <span className={`text-[10px] font-bold ${isPos ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isPos ? '▲' : '▼'} {Math.abs(coin.change).toFixed(2)}%
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function HeroSection() {
  const navigate = useNavigate()
  return (
    <>
      <section className="relative flex flex-col min-h-screen overflow-hidden bg-qfs-bg">
        {/* Subtle grid */}
        <div className="absolute inset-0 quantum-grid opacity-30" />

        {/* Glow orbs */}
        <div className="absolute top-[-15%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] bg-qfs-cyan/10 rounded-full blur-[120px] pointer-events-none" />

        {/* Particle network */}
        <ParticleCanvas />

        {/* Live ticker */}
        <LiveTicker />

        {/* Hero content */}
        <div className="relative flex items-center flex-1 px-6 py-16 md:px-16">
          <div className="grid items-center w-full grid-cols-1 gap-16 mx-auto max-w-7xl lg:grid-cols-2">

            {/* Left — copy */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 border rounded-full border-emerald-500/30 bg-emerald-500/5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-semibold tracking-widest uppercase text-emerald-400">
                  QFS Assets Backup Ledger · Web3 Asset Protection
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[1.05] text-white mb-6 font-display">
                Your digital assets,{' '}
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-qfs-cyan to-blue-400">
                  backed up and recoverable
                </span>
              </h1>

              <p className="max-w-xl mb-10 text-lg leading-relaxed text-white/60">
                QFS Assets Backup Ledger gives you encrypted, multi-chain asset backup with $100M coverage and one-click recovery — so you never lose access to what you've built.
              </p>

              <div className="flex flex-wrap gap-4 mb-12">
                <Link to="/register">
                  <button className="px-8 py-4 text-sm font-bold text-white rounded-xl bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200">
                    Get Started Free
                  </button>
                </Link>
                <button
                  onClick={() => navigate("/auth/user/login")}
                  className="flex items-center gap-2 px-8 py-4 text-sm font-bold text-white transition-colors duration-200 border rounded-xl border-white/20 bg-white/5 hover:bg-white/10"
                >
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10"><LoginIcon /></span>
                  Sign In
                </button>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap items-center gap-8">
                {[
                  { value: '48,600+', label: 'Active Users' },
                  { value: '$100M', label: 'Asset Coverage' },
                  { value: '50+', label: 'Networks' },
                  { value: '99.9%', label: 'Uptime' },
                ].map((s, i) => (
                  <div key={i} className="text-center">
                    <p className="text-2xl font-black text-white">{s.value}</p>
                    <p className="text-xs text-white/40 mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right — holographic vault card */}
            <motion.div
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="hidden lg:block"
            >
              <div className="relative">
                {/* Outer glow ring */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-qfs-cyan/20 to-qfs-purple/20 blur-xl" />

                <div className="relative p-8 border glass-card rounded-3xl border-qfs-cyan/20">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-qfs-cyan">
                        <LockOutlinedIcon style={{ fontSize: 18, color: '#fff' }} />
                      </div>
                      <div>
                        <p className="font-mono text-xs text-white/40">QFS VAULT</p>
                        <p className="text-sm font-bold text-white">Quantum Secured</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-qfs-cyan animate-pulse" />
                      <span className="font-mono text-xs text-qfs-cyan">ACTIVE</span>
                    </div>
                  </div>

                  {/* Asset list */}
                  <div className="mb-6 space-y-3">
                    {[
                      { sym: '₿', name: 'Bitcoin', val: '$94,210', change: '+2.4%', pos: true, color: 'bg-orange-500' },
                      { sym: 'Ξ', name: 'Ethereum', val: '$3,480', change: '+1.8%', pos: true, color: 'bg-blue-500' },
                      { sym: '◎', name: 'Solana', val: '$182', change: '-0.6%', pos: false, color: 'bg-purple-500' },
                      { sym: '✕', name: 'XRP', val: '$2.14', change: '+3.1%', pos: true, color: 'bg-indigo-500' },
                    ].map((a, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 + i * 0.1 }}
                        className="flex items-center justify-between px-4 py-3 transition-all duration-200 border rounded-xl bg-white/5 border-white/5 hover:border-qfs-cyan/20"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full ${a.color} flex items-center justify-center text-white text-xs font-bold`}>
                            {a.sym}
                          </div>
                          <span className="text-sm font-semibold text-white">{a.name}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-sm font-bold text-white">{a.val}</p>
                          <p className={`text-xs font-semibold ${a.pos ? 'text-emerald-400' : 'text-red-400'}`}>{a.change}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Security badge */}
                  <div className="flex items-center gap-3 px-4 py-3 border rounded-xl bg-emerald-500/10 border-emerald-500/20">
                    <VerifiedUserOutlinedIcon style={{ fontSize: 18, color: '#10b981' }} />
                    <div>
                      <p className="text-xs font-bold text-emerald-400">$100M Coverage Included</p>
                      <p className="text-[10px] text-white/40">Cold storage · Multi-sig · Encrypted backup</p>
                    </div>
                  </div>

                  <Link to="/register">
                    <button className="w-full mt-5 py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200">
                      Back Up My Assets
                    </button>
                  </Link>
                </div>
              </div>
            </motion.div>

          </div>
        </div>

        {/* Bottom feature strip */}
        <div className="relative px-6 py-5 border-t border-white/10 bg-black/20 md:px-16">
          <div className="grid grid-cols-2 gap-4 mx-auto max-w-7xl md:grid-cols-4">
            {[
              { icon: <LockOutlinedIcon style={{ fontSize: 20, color: '#10b981' }} />, title: 'Encrypted Backup', desc: 'Post-quantum algorithms' },
              { icon: <StorageOutlinedIcon style={{ fontSize: 20, color: '#00f5ff' }} />, title: 'Cold Storage', desc: 'Air-gapped vaults' },
              { icon: <VerifiedUserOutlinedIcon style={{ fontSize: 20, color: '#ffd700' }} />, title: '$100M Coverage', desc: 'Fully insured assets' },
              { icon: <AccountTreeOutlinedIcon style={{ fontSize: 20, color: '#a78bfa' }} />, title: 'Multi-Chain', desc: '50+ networks supported' },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                {f.icon}
                <div>
                  <p className="text-sm font-semibold text-white">{f.title}</p>
                  <p className="text-xs text-white/40">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
