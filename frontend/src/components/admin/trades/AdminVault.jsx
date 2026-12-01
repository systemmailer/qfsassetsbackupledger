import React, { useState } from 'react';
import useFetch from '../../../hooks/useFetch';
import useAuth from '../../../hooks/useAuth';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import baseURL from '../../../shared/baseURL';
import { useQuery, useQueryClient } from 'react-query';
import { CircularProgress } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import { LockOutlined, EmojiEventsOutlined, TrendingUp, TrendingDown } from '@mui/icons-material';

const RewardModal = ({ lock, onClose, onConfirm, loading }) => {
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-md p-6 space-y-5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <EmojiEventsOutlined className="text-yellow-500 text-2xl" />
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Add Reward</h3>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl">✕</button>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-sm space-y-2">
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">User</span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                            {lock.userId?.firstname} {lock.userId?.lastname}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Coin</span>
                        <span className="font-semibold text-gray-900 dark:text-white">{lock.coinSymbol}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Locked Value</span>
                        <span className="font-semibold text-gray-900 dark:text-white">${lock.lockedUSD?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Current Value</span>
                        <span className="font-semibold text-gray-900 dark:text-white">${lock.currentValue?.toFixed(2)}</span>
                    </div>
                    {lock.reward > 0 && (
                        <div className="flex justify-between text-yellow-600 dark:text-yellow-400">
                            <span>Previous Rewards</span>
                            <span className="font-bold">+${lock.reward?.toFixed(2)}</span>
                        </div>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Reward Amount (USD) <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        placeholder="e.g. 50"
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Note / Reason
                    </label>
                    <input
                        type="text"
                        value={note}
                        onChange={e => setNote(e.target.value)}
                        placeholder="e.g. Top holder reward for Q1"
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                </div>

                <div className="flex gap-3">
                    <button onClick={onClose} className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(lock._id, amount, note)}
                        disabled={loading || !amount || Number(amount) <= 0}
                        className="flex-1 py-3 bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {loading ? <CircularProgress size={16} style={{ color: 'white' }} /> : <><EmojiEventsOutlined fontSize="small" /> Add Reward</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

const AdminVault = () => {
    const fetch = useFetch();
    const { auth } = useAuth();
    const axiosPrivate = useAxiosPrivate();
    const queryClient = useQueryClient();

    const [filter, setFilter] = useState('locked');
    const [selectedLock, setSelectedLock] = useState(null);
    const [rewarding, setRewarding] = useState(false);

    const { data, isLoading, isError } = useQuery(
        ['admin-vault', filter],
        async () => {
            const res = await fetch(`${baseURL}vault/admin/all?status=${filter}&limit=100`, auth.accessToken);
            return res.data;
        },
        { staleTime: 15000, refetchOnMount: 'always' }
    );

    const locks = data?.locks || [];

    // Stats
    const totalLocked = locks.filter(l => l.status === 'locked').reduce((s, l) => s + l.lockedUSD, 0);
    const totalCurrentValue = locks.filter(l => l.status === 'locked').reduce((s, l) => s + (l.currentValue || 0), 0);
    const totalRewardsPaid = locks.reduce((s, l) => s + (l.reward || 0), 0);
    const activeLockCount = locks.filter(l => l.status === 'locked').length;

    // Top holders (sorted by current value, locked only)
    const topHolders = [...locks]
        .filter(l => l.status === 'locked')
        .sort((a, b) => (b.currentValue || 0) - (a.currentValue || 0))
        .slice(0, 5);

    const handleAddReward = async (lockId, amount, note) => {
        setRewarding(true);
        try {
            await axiosPrivate.post(
                `${baseURL}vault/admin/reward/${lockId}`,
                { rewardUSD: Number(amount), note },
                { headers: { Authorization: `Bearer ${auth.accessToken}` } }
            );
            toast.success(`Reward of $${amount} added successfully`);
            setSelectedLock(null);
            queryClient.invalidateQueries(['admin-vault']);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to add reward');
        } finally {
            setRewarding(false);
        }
    };

    return (
        <div className="w-full">
            <ToastContainer />

            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <LockOutlined className="text-purple-600 dark:text-purple-400" /> HODL Vault Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Monitor all client locks, reward top holders, and track vault performance</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[
                    { label: 'Active Locks', value: activeLockCount, color: 'purple' },
                    { label: 'Total Locked (USD)', value: `$${totalLocked.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, color: 'blue' },
                    { label: 'Current Value', value: `$${totalCurrentValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, color: 'emerald' },
                    { label: 'Total Rewards Paid', value: `$${totalRewardsPaid.toFixed(2)}`, color: 'yellow' },
                ].map((s, i) => (
                    <div key={i} className="p-4 rounded-2xl border bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                        <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
                        <p className={`text-xl font-bold ${
                            s.color === 'purple' ? 'text-purple-600 dark:text-purple-400' :
                            s.color === 'blue' ? 'text-blue-600 dark:text-blue-400' :
                            s.color === 'emerald' ? 'text-emerald-600 dark:text-emerald-400' :
                            'text-yellow-600 dark:text-yellow-400'
                        }`}>{s.value}</p>
                    </div>
                ))}
            </div>

            {/* Top Holders Leaderboard */}
            {topHolders.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 mb-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <EmojiEventsOutlined className="text-yellow-500" /> Top Holders Leaderboard
                    </h3>
                    <div className="space-y-3">
                        {topHolders.map((lock, i) => {
                            const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
                            const isUp = lock.pnlUSD >= 0;
                            return (
                                <div key={lock._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <span className="text-xl">{medals[i]}</span>
                                        <div>
                                            <p className="font-semibold text-gray-900 dark:text-white text-sm">
                                                {lock.userId?.firstname} {lock.userId?.lastname}
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{lock.coinSymbol} · {lock.daysLeft}d left</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <p className="font-bold text-gray-900 dark:text-white text-sm">${(lock.currentValue || 0).toFixed(2)}</p>
                                            <p className={`text-xs font-semibold ${isUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                                                {isUp ? '+' : ''}{(lock.pnlUSD || 0).toFixed(2)} ({(lock.pnlPct || 0).toFixed(2)}%)
                                            </p>
                                        </div>
                                        {lock.reward > 0 && (
                                            <span className="px-2 py-0.5 text-xs font-bold bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-full">
                                                +${lock.reward.toFixed(2)} rewarded
                                            </span>
                                        )}
                                        <button
                                            onClick={() => setSelectedLock(lock)}
                                            className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-bold rounded-lg transition-all"
                                        >
                                            🎁 Reward
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Filter tabs */}
            <div className="flex gap-2 mb-4">
                {['locked', 'unlocked', 'broken', 'all'].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all capitalize ${
                            filter === f
                                ? 'bg-purple-600 text-white shadow'
                                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-purple-400'
                        }`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {/* Locks Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                {isLoading ? (
                    <div className="flex justify-center py-12"><CircularProgress /></div>
                ) : isError ? (
                    <p className="text-center py-8 text-red-500">Error loading vault data</p>
                ) : locks.length === 0 ? (
                    <p className="text-center py-10 text-gray-500 dark:text-gray-400">No locks found</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs text-gray-500 dark:text-gray-400 uppercase">
                                <tr>
                                    <th className="px-5 py-3 text-left">User</th>
                                    <th className="px-5 py-3 text-left">Coin</th>
                                    <th className="px-5 py-3 text-left">Locked USD</th>
                                    <th className="px-5 py-3 text-left">Current Value</th>
                                    <th className="px-5 py-3 text-left">P&L</th>
                                    <th className="px-5 py-3 text-left">Duration</th>
                                    <th className="px-5 py-3 text-left">Days Left</th>
                                    <th className="px-5 py-3 text-left">Reward</th>
                                    <th className="px-5 py-3 text-left">Status</th>
                                    <th className="px-5 py-3 text-left">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {locks.map(lock => {
                                    const isUp = lock.pnlUSD >= 0;
                                    return (
                                        <tr key={lock._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-gray-900 dark:text-white text-xs">{lock.userId?.firstname} {lock.userId?.lastname}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{lock.userId?.email}</p>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
                                                        {lock.coinSymbol?.slice(0, 2)}
                                                    </div>
                                                    <span className="font-semibold text-gray-900 dark:text-white">{lock.coinSymbol}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 font-semibold text-gray-900 dark:text-white">${lock.lockedUSD?.toFixed(2)}</td>
                                            <td className="px-5 py-4 font-semibold text-gray-900 dark:text-white">${(lock.currentValue || 0).toFixed(2)}</td>
                                            <td className={`px-5 py-4 font-bold ${isUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                                                <div className="flex items-center gap-1">
                                                    {isUp ? <TrendingUp fontSize="inherit" /> : <TrendingDown fontSize="inherit" />}
                                                    {isUp ? '+' : ''}{(lock.pnlUSD || 0).toFixed(2)} ({(lock.pnlPct || 0).toFixed(2)}%)
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{lock.lockDuration}d</td>
                                            <td className="px-5 py-4">
                                                {lock.status === 'locked' ? (
                                                    <span className={`font-semibold ${lock.isExpired ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-300'}`}>
                                                        {lock.isExpired ? 'Expired' : `${lock.daysLeft}d`}
                                                    </span>
                                                ) : '—'}
                                            </td>
                                            <td className="px-5 py-4">
                                                {lock.reward > 0 ? (
                                                    <div>
                                                        <span className="font-bold text-yellow-600 dark:text-yellow-400">+${lock.reward.toFixed(2)}</span>
                                                        {lock.rewardNote && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{lock.rewardNote}</p>}
                                                    </div>
                                                ) : <span className="text-gray-400">—</span>}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                                                    lock.status === 'locked' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                                                    lock.status === 'unlocked' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                    'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                                }`}>
                                                    {lock.status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                {lock.status === 'locked' && (
                                                    <button
                                                        onClick={() => setSelectedLock(lock)}
                                                        className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1"
                                                    >
                                                        <EmojiEventsOutlined style={{ fontSize: 14 }} /> Reward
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

            {selectedLock && (
                <RewardModal
                    lock={selectedLock}
                    onClose={() => setSelectedLock(null)}
                    onConfirm={handleAddReward}
                    loading={rewarding}
                />
            )}
        </div>
    );
};

export default AdminVault;
