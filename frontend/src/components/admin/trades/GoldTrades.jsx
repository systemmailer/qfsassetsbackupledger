import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useFetch from '../../../hooks/useFetch';
import useAuth from '../../../hooks/useAuth';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import baseURL from '../../../shared/baseURL';
import { useQuery, useQueryClient } from 'react-query';
import { CircularProgress } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

const CloseModal = ({ trade, onClose, onConfirm }) => {
    const [isProfit, setIsProfit] = useState(true);
    const [amount, setAmount] = useState('');
    const [useCurrentPL, setUseCurrentPL] = useState(false);
    const [livePrice, setLivePrice] = useState(null);
    const [loadingPrice, setLoadingPrice] = useState(true);

    useEffect(() => {
        const fetchPrice = async () => {
            try {
                const res = await axios.get(`${baseURL}gold/price?asset=${encodeURIComponent(trade.asset || 'XAUUSD')}`);
                setLivePrice(res.data.price);
            } catch { /* silent */ } finally {
                setLoadingPrice(false);
            }
        };
        fetchPrice();
    }, [trade.asset]);

    const unrealized = livePrice
        ? trade.direction === 'buy'
            ? ((livePrice - trade.entryPrice) / trade.entryPrice) * trade.lotSize
            : ((trade.entryPrice - livePrice) / trade.entryPrice) * trade.lotSize
        : null;

    const currentIsProfit = unrealized !== null && unrealized >= 0;
    const currentAmount = unrealized !== null ? Math.abs(unrealized).toFixed(2) : null;

    const handleConfirm = () => {
        if (useCurrentPL) {
            onConfirm(trade._id, currentIsProfit, currentAmount);
        } else {
            onConfirm(trade._id, isProfit, amount);
        }
    };

    const canSubmit = useCurrentPL
        ? unrealized !== null
        : (amount && Number(amount) > 0);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-md p-6 space-y-5">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Close Trade — {trade.asset || 'XAUUSD'}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl">✕</button>
                </div>

                {/* Trade summary */}
                <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-sm space-y-1">
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">User</span>
                        <span className="font-semibold text-gray-900 dark:text-white">{trade.userId?.firstname} {trade.userId?.lastname}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Asset</span>
                        <span className="font-semibold text-gray-900 dark:text-white">{trade.asset || 'XAUUSD'}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Direction</span>
                        <span className={`font-bold ${trade.direction === 'buy' ? 'text-emerald-600' : 'text-red-500'}`}>{trade.direction.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Margin</span>
                        <span className="font-semibold text-gray-900 dark:text-white">${trade.lotSize.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Entry Price</span>
                        <span className="font-semibold text-gray-900 dark:text-white">${trade.entryPrice?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Current Price</span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                            {loadingPrice ? <span className="text-gray-400 text-xs">fetching…</span> : livePrice ? `$${livePrice.toFixed(2)}` : '—'}
                        </span>
                    </div>
                </div>

                {/* Current P&L checkbox */}
                <label className={`flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    useCurrentPL
                        ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                        : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30'
                }`}>
                    <div className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={useCurrentPL}
                            onChange={e => setUseCurrentPL(e.target.checked)}
                            className="w-4 h-4 accent-emerald-500 cursor-pointer"
                        />
                        <div>
                            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">Use current market P&L</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Close at live calculated value</p>
                        </div>
                    </div>
                    <div className="text-right">
                        {loadingPrice ? (
                            <CircularProgress size={14} />
                        ) : unrealized !== null ? (
                            <span className={`text-sm font-black ${
                                currentIsProfit ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'
                            }`}>
                                {currentIsProfit ? '+' : '-'}${Math.abs(unrealized).toFixed(2)}
                            </span>
                        ) : (
                            <span className="text-xs text-gray-400">unavailable</span>
                        )}
                    </div>
                </label>

                {/* Manual override — only shown when checkbox is unchecked */}
                {!useCurrentPL && (
                    <>
                        <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 dark:bg-gray-700 rounded-xl">
                            <button
                                onClick={() => setIsProfit(true)}
                                className={`py-2.5 rounded-lg font-bold text-sm transition-all ${isProfit ? 'bg-emerald-500 text-white shadow' : 'text-gray-600 dark:text-gray-400'}`}
                            >
                                ✅ Profit
                            </button>
                            <button
                                onClick={() => setIsProfit(false)}
                                className={`py-2.5 rounded-lg font-bold text-sm transition-all ${!isProfit ? 'bg-red-500 text-white shadow' : 'text-gray-600 dark:text-gray-400'}`}
                            >
                                ❌ Loss
                            </button>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                {isProfit ? 'Profit' : 'Loss'} Amount (USD)
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="any"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                placeholder="e.g. 50"
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                        </div>
                    </>
                )}

                <div className="flex gap-3">
                    <button onClick={onClose} className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                        Cancel
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={!canSubmit}
                        className="flex-1 py-3 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 text-white font-bold rounded-xl transition-all disabled:opacity-50"
                    >
                        Close Trade
                    </button>
                </div>
            </div>
        </div>
    );
};

const GoldTrades = () => {
    const fetch = useFetch();
    const { auth } = useAuth();
    const axiosPrivate = useAxiosPrivate();
    const queryClient = useQueryClient();
    const [selectedTrade, setSelectedTrade] = useState(null);
    const [filter, setFilter] = useState('all');
    const [assetFilter, setAssetFilter] = useState('all');

    const { data, isLoading, isError } = useQuery(
        ['admin-gold-trades'],
        async () => {
            const res = await fetch(`${baseURL}gold?limit=100`, auth.accessToken);
            return res.data;
        },
        { staleTime: 15000, refetchOnMount: 'always' }
    );

    const trades = data?.trades || [];

    const ASSET_CATEGORIES = {
        all: () => true,
        crypto: t => !['XAUUSD', 'XAGUSD', 'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 'USD/CAD'].includes(t.asset),
        forex: t => ['EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 'USD/CAD'].includes(t.asset),
        metals: t => ['XAUUSD', 'XAGUSD'].includes(t.asset || 'XAUUSD'),
    };

    const filtered = trades
        .filter(t => filter === 'all' || t.status === filter)
        .filter(ASSET_CATEGORIES[assetFilter]);

    const openCount = trades.filter(t => t.status === 'open').length;
    const totalVolume = trades.reduce((s, t) => s + t.lotSize, 0);
    const totalProfit = trades.reduce((s, t) => s + (t.profit || 0), 0);

    const handleConfirmClose = async (tradeId, isProfit, overrideAmount) => {
        try {
            await axiosPrivate.put(
                `${baseURL}gold/admin-close/${tradeId}`,
                { isProfit, overrideAmount: Number(overrideAmount) },
                { headers: { Authorization: `Bearer ${auth.accessToken}` } }
            );
            toast.success(`${selectedTrade?.asset || 'Trade'} closed successfully`);
            setSelectedTrade(null);
            queryClient.invalidateQueries(['admin-gold-trades']);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to close trade');
        }
    };

    return (
        <div className="w-full">
            <ToastContainer />

            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    📊 Trade Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Monitor and control all user trades — Crypto, Forex & Metals</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl">
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Open Trades</p>
                    <p className="text-2xl font-black text-blue-700 dark:text-blue-300">{openCount}</p>
                </div>
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl">
                    <p className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">Total Volume</p>
                    <p className="text-2xl font-black text-yellow-700 dark:text-yellow-300">${totalVolume.toLocaleString()}</p>
                </div>
                <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl">
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Total Profit Paid</p>
                    <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300">${totalProfit.toFixed(2)}</p>
                </div>
            </div>

            {/* Filter tabs */}
            <div className="flex flex-wrap gap-2 mb-4">
                <div className="flex gap-2">
                    {['all', 'open', 'closed'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all capitalize ${
                                filter === f
                                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow'
                                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-gray-400'
                            }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
                <div className="flex gap-2">
                    {[['all', 'All Markets'], ['crypto', 'Crypto'], ['forex', 'Forex'], ['metals', 'Metals']].map(([val, label]) => (
                        <button
                            key={val}
                            onClick={() => setAssetFilter(val)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                                assetFilter === val
                                    ? 'bg-blue-600 text-white shadow'
                                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-blue-400'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                {isLoading ? (
                    <div className="flex justify-center py-12"><CircularProgress /></div>
                ) : isError ? (
                    <p className="text-center py-8 text-red-500">Error loading trades</p>
                ) : filtered.length === 0 ? (
                    <p className="text-center py-10 text-gray-500 dark:text-gray-400">No trades found for the selected filters</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs text-gray-500 dark:text-gray-400 uppercase">
                                <tr>
                                    <th className="px-5 py-3 text-left">User</th>
                                    <th className="px-5 py-3 text-left">Asset</th>
                                    <th className="px-5 py-3 text-left">Direction</th>
                                    <th className="px-5 py-3 text-left">Margin</th>
                                    <th className="px-5 py-3 text-left">Entry</th>
                                    <th className="px-5 py-3 text-left">Exit</th>
                                    <th className="px-5 py-3 text-left">P&L</th>
                                    <th className="px-5 py-3 text-left">Status</th>
                                    <th className="px-5 py-3 text-left">Closed By</th>
                                    <th className="px-5 py-3 text-left">Date</th>
                                    <th className="px-5 py-3 text-left">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {filtered.map(trade => {
                                    const isProfit = trade.profit > 0;
                                    return (
                                        <tr key={trade._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-gray-900 dark:text-white text-xs">{trade.userId?.firstname} {trade.userId?.lastname}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{trade.userId?.email}</p>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="px-2 py-0.5 text-xs font-bold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full">
                                                    {trade.asset || 'XAUUSD'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`px-2 py-1 text-xs font-bold rounded-full flex items-center gap-1 w-fit ${trade.direction === 'buy' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                                                    {trade.direction === 'buy' ? <TrendingUp fontSize="inherit" /> : <TrendingDown fontSize="inherit" />}
                                                    {trade.direction.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 font-semibold text-gray-900 dark:text-white">${trade.lotSize.toLocaleString()}</td>
                                            <td className="px-5 py-4 text-gray-700 dark:text-gray-300">${trade.entryPrice?.toFixed(2)}</td>
                                            <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{trade.exitPrice ? `$${trade.exitPrice.toFixed(2)}` : '—'}</td>
                                            <td className={`px-5 py-4 font-bold ${trade.status === 'open' ? 'text-gray-400' : isProfit ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                                                {trade.status === 'open' ? 'Open' : isProfit ? `+$${trade.profit.toFixed(2)}` : `-$${trade.loss.toFixed(2)}`}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${trade.status === 'open' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'}`}>
                                                    {trade.status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                {trade.closedBy ? (
                                                    <span className={`px-2 py-0.5 text-xs rounded-full ${trade.closedBy === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'}`}>
                                                        {trade.closedBy}
                                                    </span>
                                                ) : '—'}
                                            </td>
                                            <td className="px-5 py-4 text-xs text-gray-500 dark:text-gray-400">
                                                {new Date(trade.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-5 py-4">
                                                {trade.status === 'open' && (
                                                    <button
                                                        onClick={() => setSelectedTrade(trade)}
                                                        className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-bold rounded-lg transition-all"
                                                    >
                                                        Close
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {selectedTrade && (
                <CloseModal
                    trade={selectedTrade}
                    onClose={() => setSelectedTrade(null)}
                    onConfirm={handleConfirmClose}
                />
            )}
        </div>
    );
};

export default GoldTrades;
