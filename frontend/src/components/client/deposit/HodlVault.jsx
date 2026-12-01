import React, { useState, useEffect } from 'react'
import axios from 'axios'
import useAuth from '../../../hooks/useAuth'
import useAxiosPrivate from '../../../hooks/useAxiosPrivate'
import baseURL from '../../../shared/baseURL'
import { CircularProgress } from '@mui/material'
import {
  LockOutlined,
  LockOpenOutlined,
  WarningAmberOutlined,
  EmojiEventsOutlined,
  CloseOutlined,
} from '@mui/icons-material'
import { toast, ToastContainer } from 'react-toastify'
import { useQuery, useQueryClient } from 'react-query'
import useFetch from '../../../hooks/useFetch'
import {
  PageShell,
  PageHeader,
  StatusBadge,
  LoadingState,
  EmptyState,
  inputCls,
  labelCls,
  primaryBtnCls,
} from '../shared/ClientPageUI'

const LOCK_DURATIONS = [
  { label: '1 Month',  days: 30 },
  { label: '3 Months', days: 90 },
  { label: '6 Months', days: 180 },
  { label: '1 Year',   days: 365 },
]

const ConfirmUnlockModal = ({ lock, onConfirm, onClose, loading }) => {
  const isEarly = !lock.isExpired
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#0d0d18] rounded-2xl border border-white/10 w-full max-w-md p-6 space-y-5 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
          <CloseOutlined style={{ fontSize: 18 }} />
        </button>

        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
            isEarly ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
          }`}>
            {isEarly ? <WarningAmberOutlined style={{ fontSize: 22 }} /> : <LockOpenOutlined style={{ fontSize: 22 }} />}
          </div>
          <h3 className="text-lg font-black text-white">
            {isEarly ? 'Break Lock Early?' : 'Unlock Vault'}
          </h3>
        </div>

        <div className="p-4 bg-white/3 border border-white/8 rounded-xl space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-white/45">Coin</span>
            <span className="font-bold text-white">{lock.coinSymbol}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/45">Current Value</span>
            <span className="font-bold text-white">${lock.currentValue?.toFixed(2)}</span>
          </div>
          {isEarly ? (
            <>
              <div className="flex justify-between text-amber-400">
                <span>Penalty ({(lock.penaltyRate * 100).toFixed(0)}%)</span>
                <span className="font-bold">-${lock.penaltyAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-white/8 pt-2.5">
                <span className="text-white/45">You Receive</span>
                <span className="font-bold text-emerald-400">${lock.earlyBreakReturn?.toFixed(2)}</span>
              </div>
              <p className="text-xs text-amber-400/90 pt-1">
                {lock.daysLeft} days remaining. Breaking early costs you ${lock.penaltyAmount?.toFixed(2)}.
              </p>
            </>
          ) : (
            <div className="flex justify-between border-t border-white/8 pt-2.5">
              <span className="text-white/45">You Receive</span>
              <span className="font-bold text-emerald-400">${lock.currentValue?.toFixed(2)}</span>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-white/5 border border-white/10 text-white/60 font-bold text-sm rounded-xl hover:bg-white/8 hover:text-white transition-all"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(lock._id)}
            disabled={loading}
            className={`flex-1 py-3 font-bold text-sm text-white rounded-xl transition-all flex items-center justify-center gap-2 ${
              isEarly ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'
            } disabled:opacity-50`}
          >
            {loading ? <CircularProgress size={16} style={{ color: '#fff' }} /> : isEarly ? 'Break Lock' : 'Unlock'}
          </button>
        </div>
      </div>
    </div>
  )
}

const HodlVault = () => {
  const { auth } = useAuth()
  const axiosPrivate = useAxiosPrivate()
  const fetch = useFetch()
  const queryClient = useQueryClient()

  const [holdings, setHoldings] = useState([])
  const [selectedCoin, setSelectedCoin] = useState('')
  const [amountUSD, setAmountUSD] = useState('')
  const [lockDays, setLockDays] = useState(30)
  const [locking, setLocking] = useState(false)
  const [unlocking, setUnlocking] = useState(false)
  const [confirmLock, setConfirmLock] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${baseURL}crypto/live-balance/${auth.user._id}`)
        setHoldings(res.data.holdings || [])
        if (res.data.holdings?.length > 0) setSelectedCoin(res.data.holdings[0].coinSymbol)
      } catch { /* silent */ }
    }
    if (auth?.user?._id) load()
  }, [auth?.user?._id])

  const { data: vaultData, isLoading } = useQuery(
    ['vault', auth?.user?._id],
    async () => {
      const res = await fetch(`${baseURL}vault/user/${auth.user._id}`, auth.accessToken)
      return res.data
    },
    { staleTime: 15000, refetchOnMount: 'always', enabled: !!auth?.user?._id }
  )

  const locks = vaultData?.locks || []
  const activeLocks = locks.filter(l => l.status === 'locked')
  const pastLocks = locks.filter(l => l.status !== 'locked')

  const selectedHolding = holdings.find(h => h.coinSymbol === selectedCoin)
  const availableUSD = selectedHolding?.liveValue || selectedHolding?.totalDepositedUSD || 0
  const projectedValue = selectedHolding?.currentPrice && amountUSD
    ? (Number(amountUSD) / selectedHolding.currentPrice)
    : 0

  const handleLock = async () => {
    if (!amountUSD || Number(amountUSD) <= 0) return toast.error('Enter a valid amount')
    if (Number(amountUSD) > availableUSD) return toast.error(`Insufficient ${selectedCoin} balance`)
    setLocking(true)
    try {
      await axiosPrivate.post(`${baseURL}vault/lock`, {
        userId: auth.user._id,
        coinSymbol: selectedCoin,
        amountUSD: Number(amountUSD),
        lockDays,
      }, { headers: { Authorization: `Bearer ${auth.accessToken}` } })
      toast.success(`$${amountUSD} in ${selectedCoin} locked for ${lockDays} days`)
      setAmountUSD('')
      queryClient.invalidateQueries(['vault'])
      const res = await axios.get(`${baseURL}crypto/live-balance/${auth.user._id}`)
      setHoldings(res.data.holdings || [])
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to lock')
    } finally { setLocking(false) }
  }

  const handleUnlock = async (lockId) => {
    setUnlocking(true)
    try {
      const res = await axiosPrivate.post(
        `${baseURL}vault/unlock/${lockId}`,
        {},
        { headers: { Authorization: `Bearer ${auth.accessToken}` } }
      )
      toast.success(res.data.message)
      setConfirmLock(null)
      queryClient.invalidateQueries(['vault'])
      const res2 = await axios.get(`${baseURL}crypto/live-balance/${auth.user._id}`)
      setHoldings(res2.data.holdings || [])
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to unlock')
    } finally { setUnlocking(false) }
  }

  const totalPnL = activeLocks.reduce((s, l) => s + (l.pnlUSD || 0), 0)

  return (
    <PageShell maxWidth="max-w-6xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<EmojiEventsOutlined style={{ fontSize: 22 }} />}
        title="HODL Vault & Rewards"
        subtitle="Lock your crypto for a fixed period and earn from price appreciation"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Active Locks',  value: activeLocks.length,                                                                tone: 'text-white' },
          { label: 'Total Locked',  value: `$${activeLocks.reduce((s, l) => s + l.lockedUSD, 0).toFixed(2)}`,                 tone: 'text-emerald-400' },
          { label: 'Current Value', value: `$${activeLocks.reduce((s, l) => s + (l.currentValue || 0), 0).toFixed(2)}`,       tone: 'text-emerald-400' },
          { label: 'Total P&L',     value: `${totalPnL >= 0 ? '+' : ''}$${totalPnL.toFixed(2)}`,                              tone: totalPnL >= 0 ? 'text-emerald-400' : 'text-red-400' },
        ].map((s, i) => (
          <div key={i} className="p-4 rounded-2xl bg-white/3 border border-white/8">
            <p className="text-[10px] font-bold text-white/35 uppercase tracking-widest mb-1">{s.label}</p>
            <p className={`text-xl font-black ${s.tone}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lock Form */}
        <div className="bg-white/3 rounded-2xl border border-white/8 p-6 space-y-5 h-fit">
          <h3 className="font-black text-white text-base flex items-center gap-2">
            <LockOutlined fontSize="small" className="text-emerald-400" /> Lock Crypto
          </h3>

          <div>
            <label className={labelCls}>Select Coin</label>
            <select
              value={selectedCoin}
              onChange={e => setSelectedCoin(e.target.value)}
              className={`${inputCls} appearance-none cursor-pointer`}
            >
              {holdings.length === 0 && <option value="" className="bg-[#0d0d18]">No holdings available</option>}
              {holdings.map(h => (
                <option key={h.coinSymbol} value={h.coinSymbol} className="bg-[#0d0d18]">
                  {h.coinSymbol} — ${(h.liveValue || h.totalDepositedUSD).toFixed(2)} available
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Amount (USD)</label>
              <button type="button" onClick={() => setAmountUSD(availableUSD.toFixed(2))} className="text-[10px] font-black text-emerald-400 hover:text-emerald-300">
                MAX
              </button>
            </div>
            <input
              type="number"
              min="1"
              step="any"
              value={amountUSD}
              onChange={e => setAmountUSD(e.target.value)}
              placeholder="e.g. 500"
              className={inputCls}
            />
            <p className="text-[11px] text-white/35 mt-1.5">
              Available: <span className="font-bold text-white/80">${availableUSD.toFixed(2)}</span>
            </p>
          </div>

          <div>
            <label className={labelCls}>Lock Duration</label>
            <div className="grid grid-cols-2 gap-2">
              {LOCK_DURATIONS.map(d => (
                <button
                  key={d.days}
                  type="button"
                  onClick={() => setLockDays(d.days)}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                    lockDays === d.days
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                      : 'bg-white/3 border-white/10 text-white/50 hover:text-white hover:border-white/20'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {amountUSD && Number(amountUSD) > 0 && selectedHolding && (
            <div className="p-3.5 bg-emerald-500/8 border border-emerald-500/20 rounded-xl text-xs space-y-1">
              <p className="text-emerald-400 font-bold">Lock Preview</p>
              <p className="text-white/60">Units: ≈ {projectedValue.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 8 })} {selectedCoin}</p>
              <p className="text-white/60">Unlocks: {new Date(Date.now() + lockDays * 86400000).toLocaleDateString()}</p>
              <p className="text-amber-400">Early break penalty: ${(Number(amountUSD) * 0.30).toFixed(2)} (30%)</p>
            </div>
          )}

          <div className="p-3.5 bg-amber-500/5 border border-amber-500/15 rounded-xl text-[11px] text-white/55 space-y-1">
            <p className="text-amber-400 font-semibold">• Breaking early incurs a 30% penalty on current value</p>
            <p>• After the lock period, unlock freely with zero penalty</p>
            <p>• Locked crypto continues tracking market price</p>
          </div>

          <button
            onClick={handleLock}
            disabled={locking || !amountUSD || !selectedCoin || holdings.length === 0}
            className={primaryBtnCls}
          >
            {locking
              ? <CircularProgress size={16} style={{ color: '#fff' }} />
              : <><LockOutlined fontSize="small" /> Lock Crypto</>
            }
          </button>
        </div>

        {/* Active & Past Locks */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-black text-white text-base">Active Locks</h3>

          {isLoading ? (
            <LoadingState />
          ) : activeLocks.length === 0 ? (
            <EmptyState
              icon={<LockOutlined style={{ fontSize: 28 }} />}
              title="No active locks"
              subtitle="Lock some crypto from your holdings to start HODLing."
            />
          ) : (
            activeLocks.map(lock => {
              const isUp = lock.pnlUSD >= 0
              return (
                <div
                  key={lock._id}
                  className={`bg-white/3 rounded-2xl border overflow-hidden ${
                    lock.isExpired ? 'border-emerald-500/40' : 'border-white/8'
                  }`}
                >
                  <div className={`px-5 py-3.5 flex items-center justify-between border-b border-white/8 ${
                    lock.isExpired ? 'bg-emerald-500/8' : 'bg-white/2'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-emerald-500/15 border border-emerald-500/25 rounded-lg flex items-center justify-center text-emerald-400 font-black text-xs">
                        {lock.coinSymbol?.slice(0, 3)}
                      </div>
                      <span className="font-bold text-white text-sm">{lock.coinSymbol}</span>
                      {lock.isExpired ? (
                        <span className="px-2.5 py-0.5 text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 rounded-full">
                          Ready to Unlock
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 text-[10px] font-bold bg-white/8 text-white/60 border border-white/10 rounded-full inline-flex items-center gap-1">
                          <LockOutlined style={{ fontSize: 10 }} /> {lock.daysLeft}d left
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => setConfirmLock(lock)}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
                        lock.isExpired
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : 'bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-400'
                      }`}
                    >
                      {lock.isExpired ? 'Unlock' : 'Break Early'}
                    </button>
                  </div>

                  <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-[10px] text-white/35 uppercase tracking-wider mb-0.5">Locked Value</p>
                      <p className="font-bold text-white">${lock.lockedUSD.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/35 uppercase tracking-wider mb-0.5">Current Value</p>
                      <p className="font-bold text-white">${(lock.currentValue || 0).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/35 uppercase tracking-wider mb-0.5">P&L</p>
                      <p className={`font-bold ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isUp ? '+' : ''}{(lock.pnlUSD || 0).toFixed(2)} ({(lock.pnlPct || 0).toFixed(2)}%)
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/35 uppercase tracking-wider mb-0.5">Units</p>
                      <p className="font-bold text-white font-mono text-xs">
                        {lock.coinUnits.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 8 })}
                      </p>
                    </div>
                    {!lock.isExpired && (
                      <div className="col-span-2 md:col-span-4 p-3 bg-amber-500/8 border border-amber-500/20 rounded-xl text-xs text-amber-300/90">
                        Early break penalty: <strong>${(lock.penaltyAmount || 0).toFixed(2)}</strong> → You&apos;d receive: <strong>${(lock.earlyBreakReturn || 0).toFixed(2)}</strong>
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          )}

          {pastLocks.length > 0 && (
            <div className="bg-white/3 rounded-2xl border border-white/8 overflow-hidden mt-6">
              <div className="px-5 py-4 border-b border-white/8">
                <h4 className="font-black text-sm text-white">Lock History</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-white/8 text-[10px] text-white/35 uppercase tracking-widest">
                    <tr>
                      <th className="px-5 py-3 text-left">Coin</th>
                      <th className="px-5 py-3 text-left">Locked</th>
                      <th className="px-5 py-3 text-left">Returned</th>
                      <th className="px-5 py-3 text-left">Penalty</th>
                      <th className="px-5 py-3 text-left">Status</th>
                      <th className="px-5 py-3 text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {pastLocks.map(lock => (
                      <tr key={lock._id} className="hover:bg-white/3 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-white">{lock.coinSymbol}</td>
                        <td className="px-5 py-3.5 text-white/70">${lock.lockedUSD.toFixed(2)}</td>
                        <td className="px-5 py-3.5 text-emerald-400 font-bold">${(lock.unlockedValue || 0).toFixed(2)}</td>
                        <td className="px-5 py-3.5 text-red-400">{lock.penaltyPaid > 0 ? `-$${lock.penaltyPaid.toFixed(2)}` : '—'}</td>
                        <td className="px-5 py-3.5"><StatusBadge status={lock.status} /></td>
                        <td className="px-5 py-3.5 text-xs text-white/40">{new Date(lock.unlockedAt || lock.updatedAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {confirmLock && (
        <ConfirmUnlockModal
          lock={confirmLock}
          onConfirm={handleUnlock}
          onClose={() => setConfirmLock(null)}
          loading={unlocking}
        />
      )}
    </PageShell>
  )
}

export default HodlVault
