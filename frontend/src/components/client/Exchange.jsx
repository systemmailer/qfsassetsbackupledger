import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { fetchLivePrices } from '../../shared/priceService'
import {
  TrendingUp,
  TrendingDown,
  AddOutlined,
  FiberManualRecordOutlined,
  SwapHorizOutlined,
} from '@mui/icons-material'
import CryptoPortfolio from './deposit/CryptoPortfolio'
import CryptoConverter from './deposit/CryptoConverter'
import { PageShell, PageHeader } from './shared/ClientPageUI'

const MARKET_COINS = [
  { id: 'bitcoin',      symbol: 'BTC',  name: 'Bitcoin' },
  { id: 'ethereum',     symbol: 'ETH',  name: 'Ethereum' },
  { id: 'ripple',       symbol: 'XRP',  name: 'XRP' },
  { id: 'binancecoin',  symbol: 'BNB',  name: 'BNB' },
  { id: 'solana',       symbol: 'SOL',  name: 'Solana' },
  { id: 'cardano',      symbol: 'ADA',  name: 'Cardano' },
  { id: 'dogecoin',     symbol: 'DOGE', name: 'Dogecoin' },
  { id: 'tron',         symbol: 'TRX',  name: 'TRON' },
  { id: 'litecoin',     symbol: 'LTC',  name: 'Litecoin' },
]

function TickerStrip() {
  const [prices, setPrices] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const data = await fetchLivePrices(MARKET_COINS.map(c => c.id))
      setPrices(data)
      setLoading(false)
    }
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [])

  if (loading || !Object.keys(prices).length) return (
    <div className="h-10 bg-white/3 border border-white/8 rounded-xl animate-pulse" />
  )

  const coins = MARKET_COINS.map(c => ({
    ...c,
    price: prices[c.id]?.usd || 0,
    change: prices[c.id]?.usd_24h_change || 0,
  })).filter(c => c.price > 0)

  const items = [...coins, ...coins]

  return (
    <div className="relative overflow-hidden bg-white/3 border border-white/8 rounded-xl h-10 flex items-center">
      <div className="flex items-center gap-0 animate-[ticker_40s_linear_infinite] whitespace-nowrap">
        {items.map((c, i) => {
          const up = c.change >= 0
          return (
            <span key={i} className="inline-flex items-center gap-2 px-5 border-r border-white/5 last:border-0">
              <span className="text-xs font-black text-white">{c.symbol}</span>
              <span className="text-xs font-mono text-white/60">
                ${c.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className={`text-[10px] font-bold flex items-center gap-0.5 ${up ? 'text-emerald-400' : 'text-red-400'}`}>
                {up ? <TrendingUp style={{ fontSize: 10 }} /> : <TrendingDown style={{ fontSize: 10 }} />}
                {up ? '+' : ''}{c.change.toFixed(2)}%
              </span>
            </span>
          )
        })}
      </div>
      <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#0a0a0f] to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#0a0a0f] to-transparent pointer-events-none" />
    </div>
  )
}

function MarketTable() {
  const [prices, setPrices] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const data = await fetchLivePrices(MARKET_COINS.map(c => c.id))
      setPrices(data)
      setLoading(false)
    }
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [])

  const coins = MARKET_COINS.map(c => ({
    ...c,
    price: prices[c.id]?.usd || 0,
    change: prices[c.id]?.usd_24h_change || 0,
  }))

  return (
    <div className="bg-white/3 border border-white/8 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
        <p className="text-sm font-black text-white">Market Prices</p>
        <div className="flex items-center gap-1.5">
          <FiberManualRecordOutlined style={{ fontSize: 8, color: '#10b981' }} className="animate-pulse" />
          <span className="text-[10px] text-white/30">Live · 30s</span>
        </div>
      </div>

      {loading ? (
        <div className="divide-y divide-white/5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/5 animate-pulse" />
                <div className="space-y-1.5">
                  <div className="w-10 h-3 bg-white/5 rounded animate-pulse" />
                  <div className="w-16 h-2.5 bg-white/5 rounded animate-pulse" />
                </div>
              </div>
              <div className="space-y-1.5 text-right">
                <div className="w-20 h-3 bg-white/5 rounded animate-pulse ml-auto" />
                <div className="w-12 h-2.5 bg-white/5 rounded animate-pulse ml-auto" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-white/5">
          {coins.map(c => {
            const up = c.change >= 0
            return (
              <div key={c.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-white/3 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/15 flex items-center justify-center text-[10px] font-black text-emerald-400 flex-shrink-0">
                    {c.symbol.slice(0, 3)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{c.symbol}</p>
                    <p className="text-[10px] text-white/30">{c.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono font-bold text-white">
                    {c.price > 0
                      ? `$${c.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                      : '—'}
                  </p>
                  <p className={`text-[10px] font-bold flex items-center justify-end gap-0.5 ${up ? 'text-emerald-400' : 'text-red-400'}`}>
                    {up ? <TrendingUp style={{ fontSize: 10 }} /> : <TrendingDown style={{ fontSize: 10 }} />}
                    {up ? '+' : ''}{c.change.toFixed(2)}%
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function Exchange() {
  const navigate = useNavigate()
  const { auth } = useAuth()
  const [holdings, setHoldings] = useState(auth?.user?.cryptoHoldings || [])

  return (
    <PageShell maxWidth="max-w-6xl">
      <PageHeader
        icon={<SwapHorizOutlined style={{ fontSize: 22 }} />}
        title="Exchange & Swap"
        subtitle="Portfolio management · Live conversion · QFS secured"
        action={
          <button
            onClick={() => navigate('/user/deposit')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-all duration-200"
          >
            <AddOutlined style={{ fontSize: 16 }} /> Add Funds
          </button>
        }
      />

      <div className="mb-6">
        <TickerStrip />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <CryptoPortfolio onHoldingsLoaded={setHoldings} />
        </div>
        <div className="lg:col-span-1">
          <CryptoConverter holdings={holdings} onConvertSuccess={setHoldings} />
        </div>
      </div>

      <MarketTable />

      <style>{`
        @keyframes ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </PageShell>
  )
}
