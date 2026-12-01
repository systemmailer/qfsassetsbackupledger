import React from 'react';

const WALLETS = [
  { chain: 'BTC', addr: '1A1zP1eP5QGefi2DMPTfTL5SLmv7Divf', status: 'Secured' },
  { chain: 'ETH', addr: '0x742d35Cc6634C0532925a3b8D4C9E3Df9f4b2c1', status: 'Backed Up' },
  { chain: 'SOL', addr: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', status: 'Protected' },
  { chain: 'BNB', addr: 'bnb1grpf0955h0ykzq3ar5nmum7y6gdfl6lxfn46h2', status: 'Secured' },
  { chain: 'XRP', addr: 'rHb9CJAWyB4rj91VRWn96DkukG4bwdtyTh', status: 'Backed Up' },
  { chain: 'ADA', addr: 'addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp', status: 'Protected' },
  { chain: 'MATIC', addr: '0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e0', status: 'Secured' },
  { chain: 'DOT', addr: '15oF4uVJwmo4TdGW7VfQxNLavjCXviqxT9S1MgbjMNHr6Sd5', status: 'Backed Up' },
];

const doubled = [...WALLETS, ...WALLETS];

const chainColors = {
  BTC: '#f97316', ETH: '#6366f1', SOL: '#a855f7', BNB: '#eab308',
  XRP: '#3b82f6', ADA: '#06b6d4', MATIC: '#8b5cf6', DOT: '#ec4899',
};

export default function WalletMarquee() {
  return (
    <section className="relative py-12 bg-qfs-navy border-y border-white/8 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-gold/30 to-transparent" />

      {/* Label */}
      <div className="text-center mb-6">
        <p className="text-xs font-bold tracking-widest text-white/30 uppercase">
          Recently backed-up wallets · Live vault activity
        </p>
      </div>

      {/* Marquee */}
      <div className="overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap">
          {doubled.map((w, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-3 mx-4 px-5 py-3 rounded-xl glass-card border border-white/8 flex-shrink-0"
            >
              <span
                className="text-xs font-black px-2 py-0.5 rounded-md"
                style={{ color: chainColors[w.chain] || '#fff', backgroundColor: (chainColors[w.chain] || '#fff') + '22' }}
              >
                {w.chain}
              </span>
              <span className="text-xs text-white/40 font-mono">
                {w.addr.slice(0, 12)}…{w.addr.slice(-6)}
              </span>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                ✓ {w.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
