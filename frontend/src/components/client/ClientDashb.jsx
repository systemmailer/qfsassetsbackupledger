import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import useAxiosPrivate from '../../hooks/useAxiosPrivate';
import baseURL from '../../shared/baseURL';
import { fetchLivePrices } from '../../shared/priceService';
import CreateWithdrawal from './withdrawal/CreateWithdrawal';
import useIsStandalone from '../../hooks/useIsStandalone';
import { ALL_QUICK_ACTIONS, getFavoriteActions } from './shared/quickActionsCatalog';
import {
  ArrowDownwardOutlined,
  ArrowUpwardOutlined,
  AppsOutlined,
  SyncOutlined,
  SearchOutlined,
  AccountBalanceWalletOutlined,
  ShowChartOutlined,
  KeyboardArrowUpOutlined,
  KeyboardArrowDownOutlined,
} from '@mui/icons-material';

const CRYPTO_LIST = [
  { id: 'bitcoin',     symbol: 'BTC',  name: 'Bitcoin',  color: '#f7931a' },
  { id: 'ethereum',    symbol: 'ETH',  name: 'Ethereum', color: '#627eea' },
  { id: 'ripple',      symbol: 'XRP',  name: 'XRP',      color: '#00aae4' },
  { id: 'solana',      symbol: 'SOL',  name: 'Solana',   color: '#9945ff' },
  { id: 'binancecoin', symbol: 'BNB',  name: 'BNB',      color: '#f3ba2f' },
  { id: 'cardano',     symbol: 'ADA',  name: 'Cardano',  color: '#3cc8c8' },
  { id: 'dogecoin',    symbol: 'DOGE', name: 'Dogecoin', color: '#c2a633' },
  { id: 'tron',        symbol: 'TRX',  name: 'TRON',     color: '#ef0027' },
  { id: 'litecoin',    symbol: 'LTC',  name: 'Litecoin', color: '#bfbbbb' },
];

// ── Asset row ─────────────────────────────────────────────────────────────────
const AssetRow = ({ coin, price, change, holding }) => {
  const isPos = (change ?? 0) >= 0;
  const units = holding?.coinUnits || 0;
  const holdUSD = (holding?.liveValue > 0)
    ? holding.liveValue
    : (price && units > 0) ? units * price : (holding?.totalDepositedUSD || 0);

  return (
    <tr className="border-b border-white/4 hover:bg-white/3 transition-colors">
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black flex-shrink-0"
            style={{ background: `${coin.color}18`, border: `1.5px solid ${coin.color}50`, color: coin.color }}>
            {coin.symbol.slice(0, 3)}
          </div>
          <div>
            <p className="text-sm font-semibold text-white leading-none">{coin.symbol}</p>
            <p className="text-xs text-white/35 mt-0.5">{coin.name}</p>
          </div>
        </div>
      </td>
      <td className="py-3 px-4 text-right">
        <p className="text-sm text-white/80 font-medium">
          {price ? `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}` : '—'}
        </p>
      </td>
      <td className="py-3 px-4 text-right">
        <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${isPos ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
          {isPos ? <KeyboardArrowUpOutlined style={{ fontSize: 13 }} /> : <KeyboardArrowDownOutlined style={{ fontSize: 13 }} />}
          {change != null ? `${Math.abs(change).toFixed(2)}%` : '—'}
        </span>
      </td>
      <td className="py-3 px-4 text-right">
        <p className="text-sm font-semibold text-white">
          ${holdUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <p className="text-xs text-white/30">{units > 0 ? `${units.toFixed(5)} ${coin.symbol}` : `0 ${coin.symbol}`}</p>
      </td>
    </tr>
  );
};

// ── Main ──────────────────────────────────────────────────────────────────────
const ClientDashb = () => {
  const { auth, setAuth } = useAuth();
  const navigate = useNavigate();
  const user = auth?.user;
  const userId           = user?._id;
  const totalDeposited   = user?.totalDepositBalance     || 0;
  const activeInvestment = user?.activeInvestmentBalance || 0;
  const totalWithdrawn   = user?.totalWithdrawalBalance  || 0;

  const [liveData, setLiveData]   = useState(null);
  const [prices, setPrices]       = useState(() => {
    const map = {};
    (user?.cryptoHoldings || []).forEach(h => {
      if (h.coin && h.priceAtDeposit > 0)
        map[h.coin] = { usd: h.priceAtDeposit, usd_24h_change: 0 };
    });
    return map;
  });
  const [syncTime, setSyncTime]   = useState('');
  const [search, setSearch]       = useState('');
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const axiosPrivate = useAxiosPrivate();
  const isStandalone = useIsStandalone();
  const visibleActions = isStandalone ? getFavoriteActions() : ALL_QUICK_ACTIONS;

  // Re-fetch fresh user on mount to bust stale sessionStorage data
  useEffect(() => {
    if (!userId) return;
    axiosPrivate.get(`${baseURL}user/me`)
      .then(res => setAuth(prev => ({ ...prev, user: res.data })))
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const loadLiveBalance = useCallback(async () => {
    if (!userId) return;
    const coinIds = CRYPTO_LIST.map(c => c.id);
    try {
      const [liveRes, livePrices] = await Promise.all([
        axiosPrivate.get(`${baseURL}crypto/live-balance/${userId}`),
        fetchLivePrices(coinIds),
      ]);
      const { baseBalance, holdings: rawHoldings, totalDepositedUSD: cryptoCostBasis } = liveRes.data;
      let cryptoLiveValue = 0;
      const enriched = (rawHoldings || []).map(h => {
        const currentPrice = livePrices[h.coin]?.usd || 0;
        const change24h    = livePrices[h.coin]?.usd_24h_change || 0;
        const liveValue    = h.coinUnits > 0 && currentPrice > 0 ? h.coinUnits * currentPrice : (h.totalDepositedUSD || 0);
        cryptoLiveValue += liveValue;
        return { ...h, currentPrice, change24h, liveValue };
      });
      // liveBalance = base balance adjusted for crypto price movement
      // base balance already includes crypto cost basis, so we swap it out for live value
      const costBasis = cryptoCostBasis || enriched.reduce((s, h) => s + (h.totalDepositedUSD || 0), 0);
      const liveAdjustedBalance = baseBalance - costBasis + cryptoLiveValue;
      setLiveData({ baseBalance, cryptoLiveValue, totalLiveBalance: Math.max(0, liveAdjustedBalance), holdings: enriched });
      if (Object.keys(livePrices).length > 0) setPrices(livePrices);
      setSyncTime(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('[dashboard] fetch failed:', err?.response?.status, err?.message);
      try {
        const livePrices = await fetchLivePrices(coinIds);
        if (Object.keys(livePrices).length > 0) { setPrices(livePrices); setSyncTime(new Date().toLocaleTimeString()); }
      } catch { /* silent */ }
    }
  }, [userId, axiosPrivate]);

  useEffect(() => {
    loadLiveBalance();
    const interval = setInterval(loadLiveBalance, 30000);
    return () => clearInterval(interval);
  }, [loadLiveBalance]);

  const baseBalance    = user?.balance || 0;
  const liveBalance    = liveData?.totalLiveBalance ?? baseBalance;
  const portfolioValue = liveData?.cryptoLiveValue  ?? 0;
  const pnl            = portfolioValue - (user?.totalDepositBalance || 0);
  const pnlIsPos       = pnl >= 0;
  const holdings       = liveData?.holdings || user?.cryptoHoldings || [];

  const filtered = CRYPTO_LIST.filter(c =>
    c.symbol.toLowerCase().includes(search.toLowerCase()) ||
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.firstname || 'there';

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white px-4 py-6 md:px-6 lg:px-8">

      {/* ── Greeting row ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs text-white/35 font-medium">{greeting},</p>
          <h1 className="text-xl font-bold text-white">{firstName}</h1>
        </div>
        {syncTime && (
          <div className="flex items-center gap-1.5 text-xs text-white/30">
            <SyncOutlined style={{ fontSize: 13, color: '#10b981' }} />
            <span>Synced {syncTime}</span>
          </div>
        )}
      </div>

      {/* ── Two-column layout ── */}
      <div className="flex flex-col lg:flex-row gap-5">

        {/* ── LEFT COLUMN ── */}
        <div className="flex flex-col gap-5 lg:w-72 xl:w-80 flex-shrink-0">

          {/* Balance card */}
          <div className="rounded-2xl p-5 relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 50%, #0a0a0f 100%)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #10b981 0%, transparent 60%)' }} />
            <div className="relative">
              <p className="text-xs text-emerald-300/60 font-medium uppercase tracking-widest mb-1">Total Balance</p>
              <p className="text-3xl font-black text-white tracking-tight">
                ${liveBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {portfolioValue > 0 && (
                  <span className={`text-xs font-semibold ${pnlIsPos ? 'text-emerald-400' : 'text-red-400'}`}>
                    {pnlIsPos ? '▲' : '▼'} {pnlIsPos ? '+' : ''}{pnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                  </span>
                )}
                {prices['ripple']?.usd && (
                  <span className="text-xs text-white/40">
                    ≈ <span className="text-white/70 font-semibold">
                      {(liveBalance / prices['ripple'].usd).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} XRP
                    </span>
                  </span>
                )}
              </div>
              {/* CTA row */}
              <div className="flex gap-2 mt-4">
                <button onClick={() => navigate('/user/deposit')}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold transition-colors">
                  <ArrowDownwardOutlined style={{ fontSize: 14 }} /> Deposit
                </button>
                <button onClick={() => setWithdrawOpen(true)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-colors border border-white/10">
                  <ArrowUpwardOutlined style={{ fontSize: 14 }} /> Withdraw
                </button>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="rounded-2xl border border-white/8 bg-white/3 divide-y divide-white/6">
            {[
              { label: 'Total Deposited',  value: totalDeposited,   icon: <ArrowDownwardOutlined style={{ fontSize: 15 }} />, color: 'text-emerald-400' },
              { label: 'Active Invested',  value: activeInvestment, icon: <ShowChartOutlined style={{ fontSize: 15 }} />,     color: 'text-blue-400' },
              { label: 'Portfolio Value',  value: portfolioValue,   icon: <AccountBalanceWalletOutlined style={{ fontSize: 15 }} />, color: 'text-purple-400' },
              { label: 'Total Withdrawn',  value: totalWithdrawn,   icon: <ArrowUpwardOutlined style={{ fontSize: 15 }} />,   color: 'text-amber-400' },
            ].map((s, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className={`${s.color} opacity-70`}>{s.icon}</span>
                  <span className="text-xs text-white/50">{s.label}</span>
                </div>
                <span className={`text-sm font-bold ${s.color}`}>
                  ${s.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl border border-white/8 bg-white/3 p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Quick Actions</p>
              <button
                type="button"
                onClick={() => navigate('/user/services')}
                className="text-[10px] font-bold text-emerald-400/80 hover:text-emerald-400 transition-colors"
              >
                {isStandalone ? 'Edit' : 'All Services'}
              </button>
            </div>
            <div className={`grid gap-2 ${isStandalone ? 'grid-cols-5' : 'grid-cols-4'}`}>
              {visibleActions.map(a => (
                <button key={a.id}
                  onClick={() => a.id === 'withdraw' ? setWithdrawOpen(true) : navigate(a.path)}
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-emerald-500/8 hover:border-emerald-500/20 border border-transparent transition-all group">
                  <a.Icon style={{ fontSize: 18 }} className="text-white/45 group-hover:text-emerald-400 transition-colors" />
                  <span className="text-[9px] text-white/40 group-hover:text-white/75 transition-colors text-center leading-tight">{a.label}</span>
                </button>
              ))}
              {isStandalone && (
                <button
                  onClick={() => navigate('/user/services')}
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-emerald-500/8 border border-emerald-500/20 hover:bg-emerald-500/15 transition-all group">
                  <AppsOutlined style={{ fontSize: 18 }} className="text-emerald-400 transition-colors" />
                  <span className="text-[9px] text-emerald-400 font-semibold text-center leading-tight">More</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="flex-1 flex flex-col gap-5 min-w-0">

          {/* Summary cards row */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { label: 'Main Balance',    value: liveBalance,    sub: 'Available to use',   color: '#10b981', bg: 'rgba(16,185,129,0.08)',  border: 'rgba(16,185,129,0.15)' },
              { label: 'Crypto Holdings', value: portfolioValue, sub: `${holdings.length} active coins`, color: '#a78bfa', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.15)' },
              { label: 'Investment',      value: activeInvestment, sub: 'Active plans',     color: '#60a5fa', bg: 'rgba(96,165,250,0.08)',  border: 'rgba(96,165,250,0.15)', span: true },
            ].map((c, i) => (
              <div key={i} className={`rounded-2xl p-4 ${c.span ? 'col-span-2 md:col-span-1' : ''}`}
                style={{ background: c.bg, border: `1px solid ${c.border}` }}>
                <p className="text-xs font-medium mb-2" style={{ color: c.color, opacity: 0.7 }}>{c.label}</p>
                <p className="text-xl font-black text-white">
                  ${c.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-white/30 mt-1">{c.sub}</p>
              </div>
            ))}
          </div>

          {/* Asset table */}
          <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden flex-1">
            {/* Table header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/6">
              <p className="text-sm font-bold text-white">Market Assets</p>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <SearchOutlined style={{ fontSize: 14, color: 'rgba(255,255,255,0.3)', position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search..."
                    className="bg-white/5 border border-white/8 rounded-lg pl-7 pr-3 py-1.5 text-xs text-white placeholder-white/25 outline-none focus:border-emerald-500/40 transition-colors w-32"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs text-emerald-400 font-semibold">Live</span>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/4">
                    <th className="text-left py-2.5 px-4 text-[10px] font-bold text-white/25 uppercase tracking-widest">Asset</th>
                    <th className="text-right py-2.5 px-4 text-[10px] font-bold text-white/25 uppercase tracking-widest">Price</th>
                    <th className="text-right py-2.5 px-4 text-[10px] font-bold text-white/25 uppercase tracking-widest">24h</th>
                    <th className="text-right py-2.5 px-4 text-[10px] font-bold text-white/25 uppercase tracking-widest">Holdings</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(coin => (
                    <AssetRow key={coin.id} coin={coin}
                      price={prices[coin.id]?.usd}
                      change={prices[coin.id]?.usd_24h_change}
                      holding={holdings.find(h => h.coin === coin.id)}
                    />
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={4} className="py-10 text-center text-sm text-white/25">No assets found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <CreateWithdrawal open={withdrawOpen} handleClose={() => setWithdrawOpen(false)} />
    </div>
  );
};

export default ClientDashb;
