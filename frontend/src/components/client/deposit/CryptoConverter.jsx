import React, { useEffect, useState, useCallback } from 'react'
import useAuth from '../../../hooks/useAuth'
import useAxiosPrivate from '../../../hooks/useAxiosPrivate'
import baseURL from '../../../shared/baseURL'
import { fetchLivePrices } from '../../../shared/priceService'
import { SwapVertOutlined, RefreshOutlined, CheckCircleOutlined, WarningAmberOutlined } from '@mui/icons-material'
import { CircularProgress } from '@mui/material'
import { toast, ToastContainer } from 'react-toastify'

const SUPPORTED_COINS = [
  { id: 'bitcoin',       symbol: 'BTC',   name: 'Bitcoin' },
  { id: 'ethereum',      symbol: 'ETH',   name: 'Ethereum' },
  { id: 'tether',        symbol: 'USDT',  name: 'Tether' },
  { id: 'usd-coin',      symbol: 'USDC',  name: 'USD Coin' },
  { id: 'binancecoin',   symbol: 'BNB',   name: 'BNB' },
  { id: 'solana',        symbol: 'SOL',   name: 'Solana' },
  { id: 'ripple',        symbol: 'XRP',   name: 'XRP' },
  { id: 'cardano',       symbol: 'ADA',   name: 'Cardano' },
  { id: 'dogecoin',      symbol: 'DOGE',  name: 'Dogecoin' },
  { id: 'tron',          symbol: 'TRX',   name: 'TRON' },
  { id: 'litecoin',      symbol: 'LTC',   name: 'Litecoin' },
  { id: 'matic-network', symbol: 'MATIC', name: 'Polygon' },
]

const selectCls = 'w-full px-3 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500/50 transition-all appearance-none cursor-pointer'

export default function CryptoConverter({ holdings: externalHoldings, onConvertSuccess }) {
  const { auth } = useAuth()
  const axiosPrivate = useAxiosPrivate()

  const [prices, setPrices]               = useState({})
  const [loadingPrices, setLoadingPrices] = useState(true)
  const [converting, setConverting]       = useState(false)
  const [fromCoin, setFromCoin]           = useState('')
  const [toCoin, setToCoin]               = useState('')
  const [usdAmount, setUsdAmount]         = useState('')
  const [lastUpdated, setLastUpdated]     = useState(null)

  const holdings = externalHoldings || auth?.user?.cryptoHoldings || []

  useEffect(() => {
    if (holdings.length > 0 && !fromCoin) setFromCoin(holdings[0].coinSymbol)
  }, [holdings])

  useEffect(() => {
    if (fromCoin) setToCoin(fromCoin === 'USDT' ? 'BTC' : 'USDT')
  }, [fromCoin])

  const fetchPrices = useCallback(async () => {
    try {
      const data = await fetchLivePrices(SUPPORTED_COINS.map(c => c.id))
      setPrices(data)
      setLastUpdated(new Date())
    } catch { /* keep stale */ }
    finally { setLoadingPrices(false) }
  }, [])

  useEffect(() => {
    fetchPrices()
    const t = setInterval(fetchPrices, 30000)
    return () => clearInterval(t)
  }, [fetchPrices])

  const fromHolding  = holdings.find(h => h.coinSymbol === fromCoin)
  const fromCoinData = SUPPORTED_COINS.find(c => c.symbol === fromCoin)
  const toCoinData   = SUPPORTED_COINS.find(c => c.symbol === toCoin)
  const fromPrice    = fromCoinData ? (prices[fromCoinData.id]?.usd || 0) : 0
  const toPrice      = toCoinData   ? (prices[toCoinData.id]?.usd  || 0) : 0

  const availableUSD  = fromHolding?.totalDepositedUSD || 0
  const inputUSD      = parseFloat(usdAmount) || 0
  const toCoinUnits   = toPrice > 0 && inputUSD > 0 ? inputUSD / toPrice : 0
  const fromCoinUnits = fromPrice > 0 && inputUSD > 0 ? inputUSD / fromPrice : 0
  const isInsufficient = inputUSD > availableUSD
  const canConvert = inputUSD > 0 && !isInsufficient && fromCoin && toCoin && fromCoin !== toCoin && !converting

  const handleConvert = async () => {
    if (!canConvert) return
    setConverting(true)
    try {
      const res = await axiosPrivate.post(
        `${baseURL}crypto/convert/${auth.user._id}`,
        { fromSymbol: fromCoin, toSymbol: toCoin, fromCoinId: fromCoinData?.id, toCoinId: toCoinData?.id, amountUSD: inputUSD }
      )
      toast.success(`Converted $${inputUSD.toFixed(2)} from ${fromCoin} to ${toCoin}`)
      setUsdAmount('')
      if (onConvertSuccess) onConvertSuccess(res.data.holdings)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Conversion failed')
    } finally { setConverting(false) }
  }

  return (
    <div className="bg-white/3 border border-white/8 rounded-2xl overflow-hidden">
      <ToastContainer theme="dark" />

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
        <div>
          <p className="text-sm font-black text-white">Convert</p>
          <p className="text-[10px] text-white/30 mt-0.5">Swap holdings at live rates</p>
        </div>
        <button onClick={fetchPrices}
          className="p-1.5 rounded-lg text-white/30 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all">
          <RefreshOutlined style={{ fontSize: 16 }} />
        </button>
      </div>

      <div className="p-5 space-y-4">
        {loadingPrices ? (
          <div className="flex items-center justify-center py-8">
            <CircularProgress size={24} style={{ color: '#10b981' }} />
          </div>
        ) : holdings.length === 0 ? (
          <p className="text-center text-sm text-white/30 py-6">No holdings to convert. Make a deposit first.</p>
        ) : (
          <>
            {/* From */}
            <div className="bg-white/3 border border-white/8 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">From</p>
                {fromHolding && (
                  <span className="text-[10px] text-white/30">
                    Available: <span className="font-bold text-white/60">${availableUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <select value={fromCoin} onChange={e => setFromCoin(e.target.value)} className={`flex-1 ${selectCls}`}>
                  {holdings.map(h => (
                    <option key={h.coinSymbol} value={h.coinSymbol} className="bg-[#0d0d18]">
                      {h.coinSymbol} — ${h.totalDepositedUSD.toFixed(2)}
                    </option>
                  ))}
                </select>
                <div className="relative w-32">
                  <input
                    type="number" min="0" step="any" value={usdAmount}
                    onChange={e => setUsdAmount(e.target.value)}
                    placeholder="0.00"
                    className={`w-full px-3 py-3 pr-10 rounded-xl bg-white/5 border text-white text-sm text-right focus:outline-none focus:border-emerald-500/50 transition-all ${
                      isInsufficient ? 'border-red-500/50' : 'border-white/10'
                    }`}
                  />
                  <button type="button" onClick={() => setUsdAmount(availableUSD.toFixed(2))}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-black text-emerald-400 hover:text-emerald-300">
                    MAX
                  </button>
                </div>
              </div>
              {isInsufficient && (
                <div className="flex items-center gap-1.5">
                  <WarningAmberOutlined style={{ fontSize: 12, color: '#ef4444' }} />
                  <p className="text-xs text-red-400">Exceeds available ${availableUSD.toFixed(2)}</p>
                </div>
              )}
              {fromPrice > 0 && inputUSD > 0 && !isInsufficient && (
                <p className="text-[10px] text-white/25">
                  ≈ {fromCoinUnits.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 8 })} {fromCoin}
                  &nbsp;@ ${fromPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              )}
            </div>

            {/* Swap button */}
            <div className="flex justify-center">
              <button
                onClick={() => {
                  const toHolding = holdings.find(h => h.coinSymbol === toCoin)
                  if (toHolding) { setFromCoin(toCoin); setToCoin(fromCoin); setUsdAmount('') }
                }}
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-emerald-400 hover:border-emerald-500/30 hover:bg-emerald-500/8 transition-all">
                <SwapVertOutlined style={{ fontSize: 18 }} />
              </button>
            </div>

            {/* To */}
            <div className="bg-white/3 border border-white/8 rounded-xl p-4 space-y-3">
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">To</p>
              <div className="flex gap-2">
                <select value={toCoin} onChange={e => setToCoin(e.target.value)} className={`flex-1 ${selectCls}`}>
                  {SUPPORTED_COINS.filter(c => c.symbol !== fromCoin).map(c => (
                    <option key={c.id} value={c.symbol} className="bg-[#0d0d18]">{c.symbol} — {c.name}</option>
                  ))}
                </select>
                <div className="w-32 px-3 py-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 text-right">
                  <p className="text-sm font-black text-emerald-400">
                    {toCoinUnits > 0 ? toCoinUnits.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 8 }) : '—'}
                  </p>
                  <p className="text-[10px] text-white/30">{toCoin}</p>
                </div>
              </div>
              {toPrice > 0 && (
                <p className="text-[10px] text-white/25">
                  1 {toCoin} = ${toPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                </p>
              )}
            </div>

            {/* Rate summary */}
            {inputUSD > 0 && !isInsufficient && toCoinUnits > 0 && (
              <div className="p-3.5 rounded-xl bg-white/3 border border-white/8 text-center space-y-1">
                <p className="text-sm text-white/70">
                  <span className="font-black text-white">${inputUSD.toFixed(2)} {fromCoin}</span>
                  <span className="text-white/30 mx-2">→</span>
                  <span className="font-black text-emerald-400">
                    {toCoinUnits.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 8 })} {toCoin}
                  </span>
                </p>
                <p className="text-[10px] text-white/25">
                  Rate: 1 {fromCoin} = {(fromPrice / toPrice).toLocaleString('en-US', { maximumFractionDigits: 8 })} {toCoin}
                </p>
              </div>
            )}

            {/* CTA */}
            <button onClick={handleConvert} disabled={!canConvert}
              className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2">
              {converting
                ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Converting…</>
                : <><CheckCircleOutlined style={{ fontSize: 16 }} /> Convert Now</>
              }
            </button>

            {lastUpdated && (
              <p className="text-[10px] text-center text-white/20">
                Rates updated {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
