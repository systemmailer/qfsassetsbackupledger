import React, { useEffect, useState, useCallback } from 'react'
import useAuth from '../../../hooks/useAuth'
import useAxiosPrivate from '../../../hooks/useAxiosPrivate'
import baseURL from '../../../shared/baseURL'
import { fetchLivePrices } from '../../../shared/priceService'
import { TrendingUp, TrendingDown, RefreshOutlined, AccountBalanceWalletOutlined } from '@mui/icons-material'
import { CircularProgress } from '@mui/material'

const POLL_INTERVAL = 30000

export default function CryptoPortfolio({ onHoldingsLoaded }) {
  const { auth } = useAuth()
  const axiosPrivate = useAxiosPrivate()

  const [holdings, setHoldings] = useState([])
  const [summary, setSummary] = useState({ cryptoLiveValue: 0, baseBalance: 0 })
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  const loadAndEnrich = useCallback(async () => {
    if (!auth?.user?._id) return
    try {
      const res = await axiosPrivate.get(`${baseURL}crypto/live-balance/${auth.user._id}`)
      const { baseBalance, holdings: raw } = res.data

      if (!raw || raw.length === 0) {
        setHoldings([])
        setSummary({ cryptoLiveValue: 0, baseBalance: baseBalance || 0 })
        if (onHoldingsLoaded) onHoldingsLoaded([])
        return
      }

      const geckoIds = [...new Set(raw.map(h => h.coin).filter(Boolean))]
      const prices = await fetchLivePrices(geckoIds)

      let cryptoLiveValue = 0
      const enriched = raw.map(h => {
        const currentPrice = prices[h.coin]?.usd || 0
        const change24h    = prices[h.coin]?.usd_24h_change || 0
        const liveValue    = h.coinUnits > 0 && currentPrice > 0
          ? h.coinUnits * currentPrice
          : (h.totalDepositedUSD || 0)
        const pnlUSD = liveValue - (h.totalDepositedUSD || 0)
        const pnlPct = h.totalDepositedUSD > 0 ? (pnlUSD / h.totalDepositedUSD) * 100 : 0
        cryptoLiveValue += liveValue
        return { ...h, currentPrice, change24h, liveValue, pnlUSD, pnlPct }
      })

      setHoldings(enriched)
      setSummary({ cryptoLiveValue, baseBalance: baseBalance || 0 })
      setLastUpdated(new Date())
      if (onHoldingsLoaded) onHoldingsLoaded(enriched)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }, [auth?.user?._id, axiosPrivate])

  useEffect(() => {
    const init = async () => {
      if (!auth?.user?._id) return
      try {
        const res = await axiosPrivate.get(`${baseURL}crypto/live-balance/${auth.user._id}`)
        if ((res.data.holdings || []).length === 0) {
          await axiosPrivate.post(`${baseURL}crypto/backfill/${auth.user._id}`)
        }
      } catch { /* silent */ }
      await loadAndEnrich()
    }
    init()
    const interval = setInterval(loadAndEnrich, POLL_INTERVAL)
    return () => clearInterval(interval)
  }, [auth?.user?._id])

  const totalDeposited = holdings.reduce((s, h) => s + (h.totalDepositedUSD || 0), 0)
  const totalLive = summary.cryptoLiveValue
  const totalPnL = totalLive - totalDeposited
  const totalPnLPct = totalDeposited > 0 ? (totalPnL / totalDeposited) * 100 : 0
  const isUp = totalPnL >= 0

  if (!loading && holdings.length === 0) return (
    <div className="bg-white/3 border border-white/8 rounded-2xl p-10 text-center">
      <AccountBalanceWalletOutlined style={{ fontSize: 36, color: 'rgba(255,255,255,0.1)', marginBottom: 12 }} />
      <p className="text-sm font-semibold text-white/30">No crypto holdings yet</p>
      <p className="text-xs text-white/20 mt-1">Make a deposit to start tracking your portfolio</p>
    </div>
  )

  return (
    <div className="bg-white/3 border border-white/8 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
        <div>
          <p className="text-sm font-black text-white">Portfolio</p>
          {lastUpdated && (
            <p className="text-[10px] text-white/30 mt-0.5">Updated {lastUpdated.toLocaleTimeString()}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {!loading && totalDeposited > 0 && (
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
              isUp
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              {isUp ? '+' : ''}{totalPnL.toFixed(2)} ({totalPnLPct.toFixed(2)}%)
            </span>
          )}
          <button onClick={loadAndEnrich}
            className="p-1.5 rounded-lg text-white/30 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all">
            <RefreshOutlined style={{ fontSize: 16 }} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <CircularProgress size={24} style={{ color: '#10b981' }} />
        </div>
      ) : (
        <div className="divide-y divide-white/5">
          {holdings.map(h => {
            const up = (h.pnlUSD || 0) >= 0
            const priceUp = (h.change24h || 0) >= 0
            return (
              <div key={h.coinSymbol} className="px-5 py-4 hover:bg-white/3 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-xs font-black text-emerald-400 flex-shrink-0">
                      {h.coinSymbol?.slice(0, 3)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{h.coinSymbol}</p>
                      <p className="text-[10px] text-white/30 capitalize">{h.coin}</p>
                    </div>
                  </div>

                  <div className="text-center hidden sm:block">
                    <p className="text-sm font-semibold text-white">
                      {h.currentPrice > 0
                        ? `$${h.currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`
                        : '—'}
                    </p>
                    <div className={`flex items-center justify-center gap-0.5 text-[10px] font-bold ${priceUp ? 'text-emerald-400' : 'text-red-400'}`}>
                      {priceUp ? <TrendingUp style={{ fontSize: 11 }} /> : <TrendingDown style={{ fontSize: 11 }} />}
                      {Math.abs(h.change24h || 0).toFixed(2)}%
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-black text-white">
                      ${(h.liveValue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className={`text-[10px] font-bold ${up ? 'text-emerald-400' : 'text-red-400'}`}>
                      {up ? '+' : ''}{(h.pnlUSD || 0).toFixed(2)} ({(h.pnlPct || 0).toFixed(2)}%)
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5 text-[10px] text-white/25">
                  <span>
                    {h.coinUnits > 0
                      ? `≈ ${h.coinUnits.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 8 })} ${h.coinSymbol}`
                      : `Deposited: $${(h.totalDepositedUSD || 0).toFixed(2)}`}
                  </span>
                  <span>
                    Avg: {h.priceAtDeposit > 0
                      ? `$${h.priceAtDeposit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`
                      : '—'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="px-5 py-3 border-t border-white/8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] text-white/25">Live · updates every 30s</span>
        </div>
        {!loading && totalDeposited > 0 && (
          <span className="text-[10px] text-white/25">
            Total: <span className="font-bold text-white/60">${totalLive.toFixed(2)}</span>
          </span>
        )}
      </div>
    </div>
  )
}
