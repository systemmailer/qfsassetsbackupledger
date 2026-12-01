import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import useAuth from '../../../hooks/useAuth';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import baseURL from '../../../shared/baseURL';
import { CircularProgress } from '@mui/material';
import { TrendingUp, TrendingDown, RefreshOutlined, Warning } from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import { useQuery, useQueryClient } from 'react-query';
import useFetch from '../../../hooks/useFetch';

const CRYPTO_ASSETS = ['BTC/USD','ETH/USD','BNB/USD','SOL/USD','XRP/USD','ADA/USD','DOGE/USD','LTC/USD','MATIC/USD','DOT/USD','AVAX/USD','LINK/USD'];

const isWeekend = () => {
    const day = new Date().getUTCDay(); // 0=Sun, 6=Sat
    return day === 0 || day === 6;
};

const PAIRS = {
    Crypto: [
        { label: 'BTC/USD', symbol: 'BINANCE:BTCUSDT', asset: 'BTC/USD' },
        { label: 'ETH/USD', symbol: 'BINANCE:ETHUSDT', asset: 'ETH/USD' },
        { label: 'BNB/USD', symbol: 'BINANCE:BNBUSDT', asset: 'BNB/USD' },
        { label: 'SOL/USD', symbol: 'BINANCE:SOLUSDT', asset: 'SOL/USD' },
        { label: 'XRP/USD', symbol: 'BINANCE:XRPUSDT', asset: 'XRP/USD' },
        { label: 'ADA/USD', symbol: 'BINANCE:ADAUSDT', asset: 'ADA/USD' },
        { label: 'DOGE/USD', symbol: 'BINANCE:DOGEUSDT', asset: 'DOGE/USD' },
        { label: 'LTC/USD', symbol: 'BINANCE:LTCUSDT', asset: 'LTC/USD' },
        { label: 'MATIC/USD', symbol: 'BINANCE:MATICUSDT', asset: 'MATIC/USD' },
        { label: 'DOT/USD', symbol: 'BINANCE:DOTUSDT', asset: 'DOT/USD' },
        { label: 'AVAX/USD', symbol: 'BINANCE:AVAXUSDT', asset: 'AVAX/USD' },
        { label: 'LINK/USD', symbol: 'BINANCE:LINKUSDT', asset: 'LINK/USD' },
    ],
    Forex: [
        { label: 'EUR/USD', symbol: 'FX:EURUSD', asset: 'EUR/USD' },
        { label: 'GBP/USD', symbol: 'FX:GBPUSD', asset: 'GBP/USD' },
        { label: 'USD/JPY', symbol: 'FX:USDJPY', asset: 'USD/JPY' },
        { label: 'USD/CHF', symbol: 'FX:USDCHF', asset: 'USD/CHF' },
        { label: 'AUD/USD', symbol: 'FX:AUDUSD', asset: 'AUD/USD' },
        { label: 'USD/CAD', symbol: 'FX:USDCAD', asset: 'USD/CAD' },
    ],
    'Gold & Metals': [
        { label: 'XAU/USD', symbol: 'OANDA:XAUUSD', asset: 'XAUUSD' },
        { label: 'XAG/USD', symbol: 'OANDA:XAGUSD', asset: 'XAGUSD' },
    ],
};

const CATEGORY_COLORS = {
    Crypto: 'blue',
    Forex: 'purple',
    'Gold & Metals': 'yellow',
};

const TradingTerminal = () => {
    const { auth } = useAuth();
    const axiosPrivate = useAxiosPrivate();
    const fetch = useFetch();
    const queryClient = useQueryClient();

    const [category, setCategory] = useState('Gold & Metals');
    const [selectedPair, setSelectedPair] = useState(PAIRS['Gold & Metals'][0]);
    const [livePrice, setLivePrice] = useState(null);
    const [priceChange, setPriceChange] = useState(null);
    const [prevPrice, setPrevPrice] = useState(null);
    const [direction, setDirection] = useState('buy');
    const [lotSize, setLotSize] = useState('');
    const [opening, setOpening] = useState(false);
    const [theme] = useState(() => document.documentElement.classList.contains('dark') ? 'dark' : 'light');

    const fetchPrice = useCallback(async (asset) => {
        try {
            const res = await axios.get(`${baseURL}gold/price?asset=${encodeURIComponent(asset)}`);
            const newPrice = res.data.price;
            setPrevPrice(prev => {
                setPriceChange(prev ? newPrice - prev : 0);
                return newPrice;
            });
            setLivePrice(newPrice);
        } catch { /* silent */ }
    }, []);

    useEffect(() => {
        setLivePrice(null);
        setPriceChange(null);
        setPrevPrice(null);
        fetchPrice(selectedPair.asset);
        const t = setInterval(() => fetchPrice(selectedPair.asset), 30000);
        return () => clearInterval(t);
    }, [selectedPair, fetchPrice]);

    const { data: tradesData, isLoading: tradesLoading } = useQuery(
        ['gold-trades', auth?.user?._id],
        async () => {
            const res = await fetch(`${baseURL}gold/user/${auth.user._id}`, auth.accessToken);
            return res.data;
        },
        { staleTime: 15000, refetchOnMount: 'always', enabled: !!auth?.user?._id }
    );

    // Live trading balance (fresh from server, not stale auth context)
    const { data: balanceData } = useQuery(
        ['trading-balance'],
        async () => {
            const res = await fetch(`${baseURL}statistics/client`, auth.accessToken);
            return res.data;
        },
        { staleTime: 15000, refetchOnMount: 'always', enabled: !!auth?.accessToken }
    );
    const liveTradingBalance = balanceData?.user?.tradingBalance || 0;

    const marketClosed = isWeekend() && !CRYPTO_ASSETS.includes(selectedPair.asset);

    const allTrades = tradesData?.trades || [];
    const openTrades = allTrades.filter(t => t.status === 'open');
    const closedTrades = allTrades.filter(t => t.status === 'closed');
    const totalProfit = closedTrades.reduce((s, t) => s + (t.profit || 0), 0);
    const totalLoss = closedTrades.reduce((s, t) => s + (t.loss || 0), 0);

    const handleOpenTrade = async () => {
        if (!lotSize || Number(lotSize) <= 0) return toast.error('Enter a valid lot size');
        if (!livePrice) return toast.error('Price not available yet');
        if (marketClosed) return toast.error('Markets are closed on weekends. Forex and metals trading resumes Monday 00:00 UTC.');
        const lot = Number(lotSize);
        if (lot > liveTradingBalance) return toast.error(`Insufficient trading balance. Available: $${liveTradingBalance.toFixed(2)}`);
        setOpening(true);
        try {
            await axiosPrivate.post(`${baseURL}gold`, {
                userId: auth.user._id,
                direction,
                lotSize: Number(lotSize),
                asset: selectedPair.asset,
            }, { headers: { Authorization: `Bearer ${auth.accessToken}` } });
            toast.success(`${selectedPair.label} ${direction.toUpperCase()} opened at $${livePrice.toFixed(2)}`);
            setLotSize('');
            queryClient.invalidateQueries(['gold-trades']);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to open trade');
        } finally {
            setOpening(false);
        }
    };

    const isUp = priceChange >= 0;
    const catColor = CATEGORY_COLORS[category];

    const formatPrice = (price) => {
        if (!price) return '—';
        return price >= 100 ? `$${price.toFixed(2)}` : `$${price.toFixed(4)}`;
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 md:ml-8 pt-20 px-4 md:px-8">
            <ToastContainer />
            <div className="max-w-7xl mx-auto py-8 space-y-6">

                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Trading Terminal</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">
                            {category} · <span className="font-semibold text-gray-700 dark:text-gray-300">{selectedPair.label}</span> — live market prices
                        </p>
                    </div>
                    <div className="flex items-center gap-3 px-5 py-3 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow">
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{selectedPair.label}</p>
                            <p className="text-2xl font-black text-gray-900 dark:text-white">
                                {livePrice ? formatPrice(livePrice) : <span className="text-base text-gray-400">Loading…</span>}
                            </p>
                        </div>
                        {priceChange !== null && livePrice && (
                            <div className={`flex items-center gap-1 text-sm font-bold ${isUp ? 'text-emerald-600' : 'text-red-500'}`}>
                                {isUp ? <TrendingUp fontSize="small" /> : <TrendingDown fontSize="small" />}
                                {isUp ? '+' : ''}{priceChange.toFixed(priceChange < 1 ? 4 : 2)}
                            </div>
                        )}
                        <button onClick={() => fetchPrice(selectedPair.asset)} className="p-1 text-gray-400 hover:text-blue-500 transition-colors">
                            <RefreshOutlined fontSize="small" />
                        </button>
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Open Trades', value: openTrades.length, color: 'text-blue-600 dark:text-blue-400' },
                        { label: 'Closed Trades', value: closedTrades.length, color: 'text-gray-700 dark:text-white' },
                        { label: 'Total Profit', value: `$${totalProfit.toFixed(2)}`, color: 'text-emerald-600 dark:text-emerald-400' },
                        { label: 'Total Loss', value: `$${totalLoss.toFixed(2)}`, color: 'text-red-500 dark:text-red-400' },
                    ].map((s, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                            <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
                            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Category tabs */}
                <div className="flex gap-2 flex-wrap">
                    {Object.keys(PAIRS).map(cat => (
                        <button
                            key={cat}
                            onClick={() => {
                                setCategory(cat);
                                setSelectedPair(PAIRS[cat][0]);
                            }}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                                category === cat
                                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-transparent'
                                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-gray-400'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Pair selector */}
                <div className="flex gap-2 flex-wrap">
                    {PAIRS[category].map(pair => (
                        <button
                            key={pair.asset}
                            onClick={() => setSelectedPair(pair)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                                selectedPair.asset === pair.asset
                                    ? catColor === 'yellow'
                                        ? 'bg-yellow-500 text-white border-transparent'
                                        : catColor === 'purple'
                                        ? 'bg-purple-600 text-white border-transparent'
                                        : 'bg-blue-600 text-white border-transparent'
                                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-gray-400'
                            }`}
                        >
                            {pair.label}
                        </button>
                    ))}
                </div>

                {/* Chart + Trade Form */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* TradingView Chart */}
                    <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                            <h3 className="font-semibold text-gray-900 dark:text-white">{selectedPair.label} <span className="text-gray-400 dark:text-gray-500 font-normal text-xs ml-1">{category}</span></h3>
                            <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Live
                            </div>
                        </div>
                        <div className="h-[420px]">
                            <iframe
                                key={selectedPair.symbol}
                                src={`https://s.tradingview.com/widgetembed/?symbol=${encodeURIComponent(selectedPair.symbol)}&interval=15&theme=${theme}&style=1&locale=en&toolbar_bg=%23f1f3f6&enable_publishing=false&hide_top_toolbar=0&hide_legend=0&save_image=0&hide_volume=1`}
                                className="w-full h-full border-0"
                                title={`${selectedPair.label} Chart`}
                                allowTransparency
                                allowFullScreen
                            />
                        </div>
                    </div>

                    {/* Trade Form */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-5">
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white text-lg">Open {selectedPair.label}</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{category}</p>
                        </div>

                        {/* Weekend warning */}
                        {marketClosed && (
                            <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                                <Warning fontSize="small" className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                                <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">Markets are closed on weekends. Forex &amp; metals trading resumes Monday 00:00 UTC. Crypto trades 24/7.</p>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 dark:bg-gray-700 rounded-xl">
                            <button
                                onClick={() => setDirection('buy')}
                                className={`py-3 rounded-lg font-bold text-sm transition-all ${
                                    direction === 'buy' ? 'bg-emerald-500 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:text-emerald-600'
                                }`}
                            >
                                ▲ BUY
                            </button>
                            <button
                                onClick={() => setDirection('sell')}
                                className={`py-3 rounded-lg font-bold text-sm transition-all ${
                                    direction === 'sell' ? 'bg-red-500 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:text-red-600'
                                }`}
                            >
                                ▼ SELL
                            </button>
                        </div>

                        <div className="p-3 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl">
                            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Entry Price · {selectedPair.label}</p>
                            <p className="text-xl font-black text-gray-900 dark:text-white">
                                {livePrice ? formatPrice(livePrice) : 'Loading…'}
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Margin / Lot Size (USD)
                            </label>
                            <input
                                type="number"
                                min="10"
                                step="any"
                                value={lotSize}
                                onChange={e => setLotSize(e.target.value)}
                                placeholder="e.g. 100"
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Available trading balance: <span className={`font-semibold ${ liveTradingBalance <= 0 ? 'text-red-500' : 'text-gray-800 dark:text-white'}`}>${liveTradingBalance.toFixed(2)}</span>
                            </p>
                        </div>

                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl text-xs text-blue-700 dark:text-blue-300 space-y-1">
                            <p>• Trading pair: <span className="font-semibold">{selectedPair.label}</span> ({category})</p>
                            <p>• Trades auto-close after 60 minutes</p>
                            <p>• Admin may close trades early with custom P&L</p>
                            <p>• Margin is deducted from your <strong>trading balance</strong> on open</p>
                        </div>

                        <button
                            onClick={handleOpenTrade}
                            disabled={opening || !livePrice || !lotSize || marketClosed || Number(lotSize) > liveTradingBalance}
                            className={`w-full py-4 font-bold text-white rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 ${
                                direction === 'buy'
                                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700'
                                    : 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            {opening
                                ? <CircularProgress size={18} style={{ color: 'white' }} />
                                : marketClosed
                                ? 'Market Closed'
                                : `${direction === 'buy' ? '▲ BUY' : '▼ SELL'} ${selectedPair.label}`}
                        </button>
                    </div>
                </div>

                {/* Unified Trades Table */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900 dark:text-white">Trade History</h3>
                        <span className="px-2 py-0.5 text-xs font-bold bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">
                            {openTrades.length} active
                        </span>
                    </div>
                    {tradesLoading ? (
                        <div className="flex justify-center py-8"><CircularProgress size={24} /></div>
                    ) : allTrades.length === 0 ? (
                        <div className="py-10 text-center text-gray-500 dark:text-gray-400">No trades yet</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs text-gray-500 dark:text-gray-400 uppercase">
                                    <tr>
                                        <th className="px-5 py-3 text-left">Pair</th>
                                        <th className="px-5 py-3 text-left">Status</th>
                                        <th className="px-5 py-3 text-left">Direction</th>
                                        <th className="px-5 py-3 text-left">Margin</th>
                                        <th className="px-5 py-3 text-left">Entry</th>
                                        <th className="px-5 py-3 text-left">Exit / Current</th>
                                        <th className="px-5 py-3 text-left">P&L</th>
                                        <th className="px-5 py-3 text-left">Closed By</th>
                                        <th className="px-5 py-3 text-left">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {allTrades.map(trade => {
                                        const tradeAsset = trade.asset || 'XAUUSD';
                                        const isOpen = trade.status === 'open';
                                        const currentPrice = selectedPair.asset === tradeAsset ? livePrice : null;
                                        const unrealized = isOpen && currentPrice
                                            ? trade.direction === 'buy'
                                                ? ((currentPrice - trade.entryPrice) / trade.entryPrice) * trade.lotSize
                                                : ((trade.entryPrice - currentPrice) / trade.entryPrice) * trade.lotSize
                                            : null;
                                        const isProfit = trade.profit > 0;
                                        const plValue = isOpen
                                            ? unrealized
                                            : (isProfit ? trade.profit : -trade.loss);
                                        const plPositive = plValue !== null && plValue >= 0;

                                        return (
                                            <tr key={trade._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                                <td className="px-5 py-4 font-semibold text-gray-700 dark:text-gray-300">{tradeAsset}</td>
                                                <td className="px-5 py-4">
                                                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                                                        isOpen
                                                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                                            : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                                                    }`}>
                                                        {isOpen ? 'Open' : 'Closed'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                                                        trade.direction === 'buy'
                                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                    }`}>
                                                        {trade.direction.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 font-semibold text-gray-900 dark:text-white">${trade.lotSize.toLocaleString()}</td>
                                                <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{formatPrice(trade.entryPrice)}</td>
                                                <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                                                    {isOpen
                                                        ? (currentPrice ? formatPrice(currentPrice) : '—')
                                                        : (trade.exitPrice ? formatPrice(trade.exitPrice) : '—')
                                                    }
                                                </td>
                                                <td className={`px-5 py-4 font-bold ${
                                                    plValue === null ? 'text-gray-400'
                                                    : plPositive ? 'text-emerald-600 dark:text-emerald-400'
                                                    : 'text-red-500 dark:text-red-400'
                                                }`}>
                                                    {plValue === null ? '—' : `${plPositive ? '+' : ''}$${Math.abs(plValue).toFixed(2)}`}
                                                </td>
                                                <td className="px-5 py-4">
                                                    {trade.closedBy ? (
                                                        <span className={`px-2 py-0.5 text-xs rounded-full ${
                                                            trade.closedBy === 'admin'
                                                                ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                                                                : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                                                        }`}>
                                                            {trade.closedBy}
                                                        </span>
                                                    ) : '—'}
                                                </td>
                                                <td className="px-5 py-4 text-xs text-gray-500 dark:text-gray-400">
                                                    {new Date(trade.createdAt).toLocaleDateString()}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TradingTerminal;
