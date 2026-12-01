import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, ArrowUpward, ArrowDownward } from '@mui/icons-material';
import { CircularProgress } from '@mui/material';
import baseURL from '../../shared/baseURL';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import CreateDeposit from './deposit/CreateDeposit';
import { useNavigate } from 'react-router-dom';

const COIN_COLORS = ['#3B82F6','#F59E0B','#10B981','#8B5CF6','#EF4444','#06B6D4','#F97316','#84CC16','#EC4899','#6366F1'];

// ─── 1. TICKER STRIP ────────────────────────────────────────────────────────
export const TickerStrip = () => {
  const [coins, setCoins] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${baseURL}crypto/prices?coins=bitcoin,ethereum,tether,binancecoin,solana,ripple,cardano,dogecoin,tron,litecoin`);
        const map = {
          bitcoin: { symbol: 'BTC', name: 'Bitcoin' },
          ethereum: { symbol: 'ETH', name: 'Ethereum' },
          tether: { symbol: 'USDT', name: 'Tether' },
          binancecoin: { symbol: 'BNB', name: 'BNB' },
          solana: { symbol: 'SOL', name: 'Solana' },
          ripple: { symbol: 'XRP', name: 'XRP' },
          cardano: { symbol: 'ADA', name: 'Cardano' },
          dogecoin: { symbol: 'DOGE', name: 'Dogecoin' },
          tron: { symbol: 'TRX', name: 'TRON' },
          litecoin: { symbol: 'LTC', name: 'Litecoin' },
        };
        setCoins(Object.entries(res.data).map(([id, d]) => ({ id, ...map[id], price: d.usd, change: d.usd_24h_change })));
      } catch (e) { /* silent */ }
    };
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  if (!coins.length) return null;

  const doubled = [...coins, ...coins];

  return (
    <div className="mb-6 overflow-hidden bg-[#0d0d18] border border-white/8 rounded-2xl">
      <div className="flex items-center">
        <div className="flex-shrink-0 px-4 py-3 text-xs font-bold text-white bg-emerald-600 rounded-l-2xl">LIVE</div>
        <div className="flex-1 overflow-hidden">
          <div className="flex animate-[ticker_30s_linear_infinite] whitespace-nowrap">
            {doubled.map((coin, i) => {
              const isPos = coin.change >= 0;
              return (
                <div key={i} className="inline-flex items-center flex-shrink-0 gap-2 px-5 py-3 border-r border-white/6">
                  <span className="text-sm font-bold text-white">{coin.symbol}</span>
                  <span className="text-sm text-white/60">${coin.price?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</span>
                  <span className={`text-xs font-semibold ${isPos ? 'text-emerald-500' : 'text-red-500'}`}>
                    {isPos ? '▲' : '▼'} {Math.abs(coin.change).toFixed(2)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── 2. QUICK STATS ROW ──────────────────────────────────────────────────────
export const QuickStats = ({ dashboardStats }) => {
  const stats = [
    {
      label: 'Main Balance',
      value: `$${(dashboardStats?.user?.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: <ArrowUpward fontSize="small" />,
      color: 'blue',
    },
    {
      label: 'Trading Account',
      value: `$${(dashboardStats?.user?.tradingBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: <TrendingUp fontSize="small" />,
      color: 'emerald',
    },
    {
      label: 'Investment Account',
      value: `$${(dashboardStats?.user?.investmentBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: <TrendingUp fontSize="small" />,
      color: 'purple',
    },
    {
      label: 'Bonus Balance',
      value: `$${(dashboardStats?.user?.bonus || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: <ArrowDownward fontSize="small" />,
      color: 'amber',
    },
  ];

  const colorMap = {
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    red:     'bg-red-500/10 text-red-400 border-red-500/20',
    blue:    'bg-blue-500/10 text-blue-400 border-blue-500/20',
    purple:  'bg-purple-500/10 text-purple-400 border-purple-500/20',
    amber:   'bg-amber-500/10 text-amber-400 border-amber-500/20',
  };

  return (
    <div className="grid grid-cols-2 gap-4 mb-6 lg:grid-cols-4">
      {stats.map((s, i) => (
        <div key={i} className={`p-4 rounded-2xl border ${colorMap[s.color]} flex items-center gap-3`}>
          <div className="p-2 rounded-xl bg-white/5">{s.icon}</div>
          <div>
            <p className="text-xs font-medium opacity-70">{s.label}</p>
            <p className="text-lg font-bold">{s.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── 3. FEAR & GREED INDEX ───────────────────────────────────────────────────
export const FearGreedIndex = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get('https://api.alternative.me/fng/?limit=1');
        setData(res.data?.data?.[0]);
      } catch (e) { /* silent */ }
    };
    load();
  }, []);

  if (!data) return null;

  const value = parseInt(data.value);
  const getColor = (v) => {
    if (v <= 25) return { text: 'text-red-400', bg: 'bg-red-500', label: 'Extreme Fear' };
    if (v <= 45) return { text: 'text-orange-400', bg: 'bg-orange-500', label: 'Fear' };
    if (v <= 55) return { text: 'text-yellow-400', bg: 'bg-yellow-500', label: 'Neutral' };
    if (v <= 75) return { text: 'text-lime-400', bg: 'bg-lime-500', label: 'Greed' };
    return { text: 'text-emerald-400', bg: 'bg-emerald-500', label: 'Extreme Greed' };
  };

  const { text, bg, label } = getColor(value);
  const rotation = -90 + (value / 100) * 180;

  return (
    <div className="flex flex-col items-center p-5 bg-[#0d0d18] border border-white/8 rounded-2xl">
      <p className="mb-3 text-sm font-semibold text-white/50">Fear & Greed Index</p>

      {/* Gauge */}
      <div className="relative w-32 h-16 mb-2">
        <svg viewBox="0 0 120 60" className="w-full h-full">
          {/* Background arc */}
          <path d="M10,60 A50,50 0 0,1 110,60" fill="none" stroke="#e5e7eb" strokeWidth="10" strokeLinecap="round" />
          {/* Colored arc */}
          <path d="M10,60 A50,50 0 0,1 110,60" fill="none"
            stroke={value <= 25 ? '#ef4444' : value <= 45 ? '#f97316' : value <= 55 ? '#eab308' : value <= 75 ? '#84cc16' : '#10b981'}
            strokeWidth="10" strokeLinecap="round"
            strokeDasharray={`${(value / 100) * 157} 157`}
          />
          {/* Needle */}
          <g transform={`rotate(${rotation}, 60, 60)`}>
            <line x1="60" y1="60" x2="60" y2="18" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
            <circle cx="60" cy="60" r="4" fill="#374151" />
          </g>
        </svg>
      </div>

      <p className={`text-3xl font-black ${text}`}>{value}</p>
      <p className={`text-sm font-bold mt-1 ${text}`}>{label}</p>
      <p className="mt-1 text-xs text-white/30">Updated daily</p>
    </div>
  );
};

// ─── 4. TOP MOVERS ───────────────────────────────────────────────────────────
export const TopMovers = () => {
  const [coins, setCoins] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${baseURL}crypto/list`);
        setCoins(res.data);
      } catch (e) { /* silent */ }
    };
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  if (!coins.length) return null;

  const sorted = [...coins].sort((a, b) => Math.abs(b.price_change_percentage_24h) - Math.abs(a.price_change_percentage_24h));
  const gainers = sorted.filter(c => c.price_change_percentage_24h > 0).slice(0, 5);
  const losers = sorted.filter(c => c.price_change_percentage_24h < 0).slice(0, 5);

  const CoinRow = ({ coin }) => {
    const isPos = coin.price_change_percentage_24h >= 0;
    return (
      <div className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-white/5 transition-colors">
        <div className="flex items-center gap-3">
          <img src={coin.image} alt={coin.name} className="w-7 h-7 rounded-full" />
          <div>
            <p className="text-sm font-semibold text-white">{coin.symbol.toUpperCase()}</p>
            <p className="text-xs text-white/40">{coin.name}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-white/70">${coin.current_price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
          <p className={`text-xs font-bold ${isPos ? 'text-emerald-500' : 'text-red-500'}`}>
            {isPos ? '+' : ''}{coin.price_change_percentage_24h?.toFixed(2)}%
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="p-5 bg-[#0d0d18] border border-white/8 rounded-2xl">
      <p className="mb-4 text-sm font-semibold text-white/50">Top Movers (24h)</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="flex items-center gap-1 mb-2 text-xs font-bold text-emerald-400 px-3"><TrendingUp fontSize="inherit" /> Top Gainers</p>
          <div>
            {gainers.map(c => <CoinRow key={c.id} coin={c} />)}
          </div>
        </div>
        <div>
          <p className="flex items-center gap-1 mb-2 text-xs font-bold text-red-400 px-3"><TrendingDown fontSize="inherit" /> Top Losers</p>
          <div>
            {losers.map(c => <CoinRow key={c.id} coin={c} />)}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── 5. PORTFOLIO DONUT + COIN DETAIL MODAL ──────────────────────────────────
export const PortfolioDonut = () => {
  const { auth } = useAuth();
  const fetch = useFetch();
  const navigate = useNavigate();

  const holdings = auth?.user?.cryptoHoldings || [];
  const [prices, setPrices] = useState({});
  const [selected, setSelected] = useState(null); // selected coin holding
  const [depositMethodId, setDepositMethodId] = useState(null);
  const [openDeposit, setOpenDeposit] = useState(false);
  const [depositMethods, setDepositMethods] = useState([]);

  const coinIds = holdings.map(h => h.coin).filter(Boolean).join(',');

  useEffect(() => {
    if (!coinIds) return;
    const load = async () => {
      try {
        const res = await axios.get(`${baseURL}crypto/prices?coins=${coinIds}`);
        setPrices(res.data);
      } catch (e) { /* silent */ }
    };
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [coinIds]);

  // Fetch deposit methods to match coin → method
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${baseURL}depositmethod`, auth.accessToken);
        setDepositMethods(res.data?.depositMethods || []);
      } catch (e) { /* silent */ }
    };
    load();
  }, []);

  if (!holdings.length) return null;

  const chartData = holdings.map((h, i) => ({
    name: h.coinSymbol,
    value: h.totalDepositedUSD,
    color: COIN_COLORS[i % COIN_COLORS.length],
    coin: h.coin,
    holding: h,
  }));

  const total = chartData.reduce((s, d) => s + d.value, 0);

  const handleCoinClick = (entry) => {
    setSelected(entry);
    // Find matching deposit method by coinSymbol
    const match = depositMethods.find(m =>
      m.coinSymbol?.toUpperCase() === entry.name?.toUpperCase() ||
      m.name?.toUpperCase().includes(entry.name?.toUpperCase())
    );
    setDepositMethodId(match?._id || null);
  };

  const priceData = selected ? prices[selected.coin] : null;
  const currentPrice = priceData?.usd || 0;
  const change24h = priceData?.usd_24h_change || 0;
  const coinUnits = currentPrice > 0 ? (selected?.value / currentPrice) : 0;

  return (
    <>
      <div className="p-5 bg-[#0d0d18] border border-white/8 rounded-2xl">
        <p className="mb-4 text-sm font-semibold text-white/50">Portfolio Allocation</p>

        <div className="flex flex-col items-center gap-6 sm:flex-row">
          {/* Donut */}
          <div className="flex-shrink-0 w-40 h-40 cursor-pointer">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={3}
                  dataKey="value"
                  onClick={(entry) => handleCoinClick(entry)}
                >
                  {chartData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={entry.color}
                      opacity={selected?.name === entry.name ? 1 : 0.75}
                      stroke={selected?.name === entry.name ? entry.color : 'transparent'}
                      strokeWidth={selected?.name === entry.name ? 3 : 0}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`$${value.toFixed(2)}`, 'Value']}
                  contentStyle={{ background: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex-1 w-full space-y-2">
            {chartData.map((entry, i) => (
              <button
                key={i}
                onClick={() => handleCoinClick(entry)}
                className={`w-full flex items-center justify-between p-2 rounded-xl transition-all ${
                  selected?.name === entry.name
                    ? 'bg-white/8 ring-1 ring-white/15'
                    : 'hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="flex-shrink-0 w-3 h-3 rounded-full" style={{ background: entry.color }} />
                  <span className="text-sm font-semibold text-white">{entry.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white">${entry.value.toFixed(2)}</p>
                  <p className="text-xs text-white/40">{((entry.value / total) * 100).toFixed(1)}%</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Coin Detail Panel */}
        {selected && (
          <div className="p-4 mt-5 space-y-3 border border-white/8 rounded-2xl bg-white/3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 text-sm font-bold text-white rounded-full" style={{ background: selected.color }}>
                  {selected.name?.slice(0, 2)}
                </div>
                <div>
                  <p className="font-bold text-white">{selected.name}</p>
                  <p className="text-xs text-white/40 capitalize">{selected.coin}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="text-lg leading-none text-white/30 hover:text-white/60">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xs text-white/40">Deposited (USD)</p>
                <p className="font-bold text-white">${selected.value.toFixed(2)}</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xs text-white/40">Coin Units</p>
                <p className="font-bold text-white">
                  {currentPrice > 0 ? `≈ ${coinUnits.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 8 })}` : '—'}
                </p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xs text-white/40">Current Price</p>
                <p className="font-bold text-white">
                  {currentPrice > 0 ? `$${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}` : '—'}
                </p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xs text-white/40">24h Change</p>
                <p className={`font-bold ${change24h >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {change24h >= 0 ? '+' : ''}{change24h.toFixed(2)}%
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              {depositMethodId ? (
                <button
                  onClick={() => setOpenDeposit(true)}
                  className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-semibold rounded-xl transition-all"
                >
                  Deposit {selected.name}
                </button>
              ) : (
                <button
                  onClick={() => navigate('/user/deposit')}
                  className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-semibold rounded-xl transition-all"
                >
                  Deposit
                </button>
              )}
              <button
                onClick={() => navigate('/user/withdrawalmethod')}
                className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-sm font-semibold rounded-xl transition-all"
              >
                Withdraw
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Deposit modal pre-filled with the matched method */}
      {openDeposit && depositMethodId && (
        <CreateDeposit
          open={openDeposit}
          handleClose={() => setOpenDeposit(false)}
          methodId={depositMethodId}
        />
      )}
    </>
  );
};
