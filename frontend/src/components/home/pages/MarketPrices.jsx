import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';

const COINS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', color: '#f97316' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', color: '#6366f1' },
  { id: 'solana', symbol: 'SOL', name: 'Solana', color: '#a855f7' },
  { id: 'ripple', symbol: 'XRP', name: 'XRP', color: '#3b82f6' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB', color: '#eab308' },
  { id: 'cardano', symbol: 'ADA', name: 'Cardano', color: '#06b6d4' },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin', color: '#f59e0b' },
  { id: 'polkadot', symbol: 'DOT', name: 'Polkadot', color: '#ec4899' },
];

function Sparkline({ data, positive }) {
  if (!data || data.length < 2) return <div className="w-16 h-8" />;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 64, h = 32;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={positive ? '#34d399' : '#f87171'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CoinCard({ coin, data }) {
  const isPos = (data?.usd_24h_change || 0) >= 0;
  const price = data?.usd;
  const change = data?.usd_24h_change;
  const sparkData = data?.sparkline || [];

  return (
    <motion.div
      whileHover={{ y: -4, borderColor: 'rgba(0,245,255,0.3)' }}
      className="glass-card rounded-2xl p-5 border border-white/8 transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,245,255,0.1)] cursor-default"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black text-white"
            style={{ backgroundColor: coin.color + '33', border: `1px solid ${coin.color}55` }}
          >
            <span style={{ color: coin.color }}>{coin.symbol[0]}</span>
          </div>
          <div>
            <p className="text-sm font-bold text-white">{coin.symbol}</p>
            <p className="text-xs text-white/40">{coin.name}</p>
          </div>
        </div>
        <Sparkline data={sparkData} positive={isPos} />
      </div>

      <div className="flex items-end justify-between">
        <p className="text-xl font-black text-white font-mono">
          {price
            ? `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: price < 1 ? 4 : 2 })}`
            : <span className="text-white/20 animate-pulse">Loading…</span>
          }
        </p>
        {change !== undefined && (
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${isPos ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
            {isPos ? '▲' : '▼'} {Math.abs(change).toFixed(2)}%
          </span>
        )}
      </div>
    </motion.div>
  );
}

export default function MarketPrices() {
  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const ids = COINS.map(c => c.id).join(',');
        const [priceRes, sparkRes] = await Promise.all([
          axios.get(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`),
          axios.get(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&sparkline=true&price_change_percentage=24h`),
        ]);

        const merged = {};
        COINS.forEach(c => {
          merged[c.id] = {
            ...priceRes.data[c.id],
            sparkline: sparkRes.data.find(d => d.id === c.id)?.sparkline_in_7d?.price?.slice(-24) || [],
          };
        });
        setPrices(merged);
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative py-28 px-6 md:px-12 bg-qfs-navy overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-cyan/30 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-purple/30 to-transparent" />

      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <p className="text-xs font-bold tracking-widest text-qfs-cyan uppercase mb-3">Live Market Data</p>
          <h2 className="text-4xl md:text-5xl font-black text-white font-display mb-4">
            Live{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-qfs-cyan to-qfs-purple">
              Market Prices
            </span>
          </h2>
          <p className="text-white/50 max-w-xl mx-auto">
            Real-time data from CoinGecko. These are the assets you can back up and recover through QFS Assets Backup Ledger.
          </p>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {COINS.map((_, i) => (
              <div key={i} className="glass-card rounded-2xl p-5 h-28 animate-pulse bg-white/5" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {COINS.map((coin, i) => (
              <motion.div
                key={coin.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
              >
                <CoinCard coin={coin} data={prices[coin.id]} />
              </motion.div>
            ))}
          </div>
        )}

        {/* Live indicator */}
        <div className="flex items-center justify-center gap-2 mt-8">
          <span className="w-2 h-2 rounded-full bg-qfs-cyan animate-pulse" />
          <span className="text-xs text-white/30 font-mono">Prices update every 60 seconds · Powered by CoinGecko</span>
        </div>
      </div>
    </section>
  );
}
