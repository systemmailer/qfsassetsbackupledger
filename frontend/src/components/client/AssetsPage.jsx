import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts'
import {
  AccountBalanceWalletOutlined,
  ArrowDownwardOutlined,
  ArrowUpwardOutlined,
  SwapHorizOutlined,
  AccountBalanceOutlined,
  LockOutlined,
  TrendingUpOutlined,
  VisibilityOutlined,
  VisibilityOffOutlined,
  KeyboardArrowUpOutlined,
  KeyboardArrowDownOutlined,
  ChevronRightOutlined,
} from '@mui/icons-material'
import useAuth from '../../hooks/useAuth'
import useAxiosPrivate from '../../hooks/useAxiosPrivate'
import baseURL from '../../shared/baseURL'
import { fetchLivePrices } from '../../shared/priceService'
import CreateWithdrawal from './withdrawal/CreateWithdrawal'
import {
  PageShell,
  PageHeader,
  TabBar,
  LoadingState,
  EmptyState,
} from './shared/ClientPageUI'

const TIMEFRAMES = [
  { key: '7D',   days: 7 },
  { key: '30D',  days: 30 },
  { key: '90D',  days: 90 },
  { key: '180D', days: 180 },
]

const COIN_COLORS = {
  BTC:  '#f7931a',
  ETH:  '#627eea',
  XRP:  '#00aae4',
  SOL:  '#9945ff',
  BNB:  '#f3ba2f',
  ADA:  '#3cc8c8',
  DOGE: '#c2a633',
  TRX:  '#ef0027',
  LTC:  '#bfbbbb',
  USDT: '#26a17b',
  USDC: '#2775ca',
}

/**
 * Reconstructs daily balance points over `days` backwards from `currentTotal`
 * using the user's completed/approved transactions.
 */
function buildEquitySeries(currentTotal, transactions, days) {
  const now = new Date()
  const dayMs = 86400000
  const startMs = now.getTime() - (days - 1) * dayMs

  // Aggregate net balance deltas per YYYY-MM-DD day
  const dailyDelta = {}
  ;(transactions || []).forEach((tx) => {
    const status = (tx.status || '').toLowerCase()
    if (status === 'declined' || status === 'rejected') return
    const t = new Date(tx.createdAt).getTime()
    if (isNaN(t) || t < startMs) return
    const key = new Date(t).toISOString().slice(0, 10)
    const amt = Number(tx.amount) || 0
    const type = (tx.type || '').toLowerCase()
    const signed = type === 'withdrawal' ? -amt : amt
    dailyDelta[key] = (dailyDelta[key] || 0) + signed
  })

  // Walk backwards from today so the final point always equals currentTotal
  const dates = []
  for (let i = 0; i < days; i++) {
    const d = new Date(startMs + i * dayMs)
    dates.push(d)
  }

  const rawValues = new Array(days).fill(0)
  rawValues[days - 1] = currentTotal

  for (let i = days - 2; i >= 0; i--) {
    const nextKey = dates[i + 1].toISOString().slice(0, 10)
    const delta = dailyDelta[nextKey] || 0
    rawValues[i] = Math.max(0, rawValues[i + 1] - delta)
  }

  // Sample evenly to keep chart crisp for 90D / 180D
  const maxPoints = days <= 30 ? days : 30
  const step = Math.max(1, Math.floor(days / maxPoints))
  const points = []

  for (let i = 0; i < days; i += step) {
    const d = dates[i]
    points.push({
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: Number(rawValues[i].toFixed(2)),
    })
  }
  const lastDate = dates[days - 1]
  const lastLabel = lastDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  if (points.length === 0 || points[points.length - 1].label !== lastLabel) {
    points.push({ label: lastLabel, value: Number(currentTotal.toFixed(2)) })
  } else {
    points[points.length - 1].value = Number(currentTotal.toFixed(2))
  }

  return points
}

const ChartTooltip = ({ active, payload, label, hidden }) => {
  if (!active || !payload?.length) return null
  const val = payload[0].value
  return (
    <div className="rounded-xl bg-[#0d0d18]/95 border border-emerald-500/25 px-3 py-2 shadow-xl">
      <p className="text-[10px] text-white/45 mb-0.5">{label}</p>
      <p className="text-xs font-black text-emerald-400">
        {hidden ? '••••••' : `$${Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
      </p>
    </div>
  )
}

export default function AssetsPage() {
  const { auth, setAuth } = useAuth()
  const axiosPrivate = useAxiosPrivate()
  const navigate = useNavigate()
  const userId = auth?.user?._id

  const [timeframe, setTimeframe] = useState('7D')
  const [activeTab, setActiveTab] = useState('assets')
  const [hideBalances, setHideBalances] = useState(false)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [holdings, setHoldings] = useState([])
  const [baseBalance, setBaseBalance] = useState(auth?.user?.balance || 0)
  const [cryptoCostBasis, setCryptoCostBasis] = useState(0)
  const [cryptoLiveValue, setCryptoLiveValue] = useState(0)
  const [xrpPrice, setXrpPrice] = useState(0)
  const [loadingHoldings, setLoadingHoldings] = useState(true)

  const loadHoldings = useCallback(async () => {
    if (!userId) return
    try {
      const res = await axiosPrivate.get(`${baseURL}crypto/live-balance/${userId}`)
      const raw = res.data?.holdings || []
      const freshBase = res.data?.baseBalance ?? auth?.user?.balance ?? 0
      const costBasis = res.data?.totalDepositedUSD ?? raw.reduce((s, h) => s + (h.totalDepositedUSD || 0), 0)
      setBaseBalance(freshBase)
      setCryptoCostBasis(costBasis)

      const coinIds = [...new Set(['ripple', ...raw.map(h => h.coin).filter(Boolean)])]
      const prices = await fetchLivePrices(coinIds)
      if (prices?.ripple?.usd) setXrpPrice(prices.ripple.usd)

      if (raw.length === 0) {
        setHoldings([])
        setCryptoLiveValue(0)
        return
      }

      const enriched = raw.map(h => {
        const currentPrice = prices[h.coin]?.usd || h.priceAtDeposit || 0
        const change24h = prices[h.coin]?.usd_24h_change || 0
        const liveValue = h.coinUnits > 0 && currentPrice > 0
          ? h.coinUnits * currentPrice
          : (h.totalDepositedUSD || 0)
        const costBasisH = h.totalDepositedUSD || 0
        const pnlUSD = liveValue - costBasisH
        const pnlPct = costBasisH > 0 ? (pnlUSD / costBasisH) * 100 : 0
        return { ...h, currentPrice, change24h, liveValue, pnlUSD, pnlPct }
      })
      const liveTotal = enriched.reduce((s, h) => s + (h.liveValue || 0), 0)
      setCryptoLiveValue(liveTotal)
      setHoldings(enriched)
    } catch { /* keep current */ }
    finally { setLoadingHoldings(false) }
  }, [userId, axiosPrivate, auth?.user?.balance])

  useEffect(() => {
    loadHoldings()
  }, [loadHoldings])

  // Re-fetch fresh user on mount to bust stale sessionStorage
  useEffect(() => {
    if (!userId) return
    axiosPrivate.get(`${baseURL}user/me`)
      .then(res => setAuth(prev => ({ ...prev, user: res.data })))
      .catch(() => {})
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  // Fresh client profile for activeInvestmentBalance
  const { data: clientData } = useQuery(
    ['client-assets', userId],
    async () => (await axiosPrivate.get(`${baseURL}client/${userId}`)).data,
    { enabled: !!userId, staleTime: 15000 }
  )

  // HODL Vault locks
  const { data: vaultData } = useQuery(
    ['vault-assets', userId],
    async () => (await axiosPrivate.get(`${baseURL}vault/user/${userId}`)).data,
    { enabled: !!userId, staleTime: 15000 }
  )

  // Transaction history for 7D/30D/90D/180D equity chart
  const { data: txData } = useQuery(
    ['tx-assets-chart', userId],
    async () => (await axiosPrivate.get(`${baseURL}transaction/user/${userId}?page=1&limit=100`)).data,
    { enabled: !!userId, staleTime: 30000 }
  )

  const activeHoldings = useMemo(
    () => holdings.filter(h => (h.liveValue > 0 || h.totalDepositedUSD > 0 || h.coinUnits > 0)),
    [holdings]
  )

  const activeLocks = (vaultData?.locks || []).filter(l => l.status === 'locked')
  const hodlBalance = activeLocks.reduce((sum, l) => sum + (l.currentValue || l.lockedUSD || 0), 0)
  const activeInvestedBalance = clientData?.activeInvestmentBalance ?? auth?.user?.activeInvestmentBalance ?? 0

  // Live-adjusted main balance: swap out crypto cost basis for live market value
  const liveAdjustedBase = Math.max(0, baseBalance - cryptoCostBasis + cryptoLiveValue)

  // Total = live-adjusted base + invested + HODL (no double-count of crypto)
  const totalAssetsValue = liveAdjustedBase + activeInvestedBalance + hodlBalance

  const selectedDays = TIMEFRAMES.find(t => t.key === timeframe)?.days || 7
  const chartData = useMemo(
    () => buildEquitySeries(totalAssetsValue, txData?.transactions || [], selectedDays),
    [totalAssetsValue, txData?.transactions, selectedDays]
  )

  const startValue = chartData[0]?.value ?? totalAssetsValue
  const periodChangeUSD = totalAssetsValue - startValue
  const periodChangePct = startValue > 0 ? (periodChangeUSD / startValue) * 100 : 0
  const periodIsPos = periodChangeUSD >= 0

  const fmtUSD = (val) =>
    hideBalances
      ? '••••••'
      : `$${Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const accountTotal = liveAdjustedBase + hodlBalance + activeInvestedBalance

  return (
    <PageShell maxWidth="max-w-4xl">
      <PageHeader
        icon={<AccountBalanceWalletOutlined style={{ fontSize: 22 }} />}
        title="Assets"
        subtitle="Unified balance overview, equity performance & accounts"
        action={
          <button
            type="button"
            onClick={() => setHideBalances(p => !p)}
            className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/55 hover:text-emerald-400 hover:border-emerald-500/30 transition-colors"
            title={hideBalances ? 'Show balances' : 'Hide balances'}
          >
            {hideBalances ? <VisibilityOffOutlined style={{ fontSize: 18 }} /> : <VisibilityOutlined style={{ fontSize: 18 }} />}
          </button>
        }
      />

      {/* ── Total Balance + Bybit-style Equity Chart Card ── */}
      <div
        className="rounded-2xl p-5 mb-4 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(6,78,59,0.55) 0%, rgba(13,13,24,0.95) 55%, #0a0a0f 100%)',
          border: '1px solid rgba(16,185,129,0.22)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <p className="text-[10px] font-bold text-emerald-300/70 uppercase tracking-widest mb-1">
              Total Assets Valuation
            </p>
            <p className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              {fmtUSD(totalAssetsValue)}
            </p>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full ${
                  periodIsPos ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                }`}
              >
                {periodIsPos ? <KeyboardArrowUpOutlined style={{ fontSize: 13 }} /> : <KeyboardArrowDownOutlined style={{ fontSize: 13 }} />}
                {hideBalances
                  ? '••••'
                  : `${periodIsPos ? '+' : ''}$${Math.abs(periodChangeUSD).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${periodIsPos ? '+' : ''}${periodChangePct.toFixed(2)}%)`
                }
              </span>
              <span className="text-[11px] text-white/35">{timeframe} change</span>
              {xrpPrice > 0 && (
                <span className="text-xs text-white/45">
                  ≈{' '}
                  <span className="text-white/80 font-bold">
                    {hideBalances
                      ? '••••'
                      : `${(totalAssetsValue / xrpPrice).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} XRP`
                    }
                  </span>
                </span>
              )}
            </div>
          </div>

          {/* 7D / 30D / 90D / 180D selector */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/30 border border-white/10">
            {TIMEFRAMES.map(tf => {
              const active = timeframe === tf.key
              return (
                <button
                  key={tf.key}
                  type="button"
                  onClick={() => setTimeframe(tf.key)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/35'
                      : 'text-white/45 hover:text-white border border-transparent'
                  }`}
                >
                  {tf.key}
                </button>
              )
            })}
          </div>
        </div>

        {/* Bybit-style smooth area chart */}
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="qfsAssetEquityGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.38} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={36}
                tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }}
              />
              <YAxis hide domain={['dataMin * 0.96', 'dataMax * 1.03']} />
              <Tooltip content={<ChartTooltip hidden={hideBalances} />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#10b981"
                strokeWidth={2.25}
                fill="url(#qfsAssetEquityGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Available Balance & In-Use Balance Cards ── */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="rounded-2xl bg-white/3 border border-white/8 p-4">
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">
            Available Balance
          </p>
          <p className="text-xl font-black text-emerald-400">{fmtUSD(liveAdjustedBase)}</p>
          <p className="text-[11px] text-white/35 mt-1">Funding & ready to use</p>
        </div>

        <div className="rounded-2xl bg-white/3 border border-white/8 p-4">
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">
            In-Use Balance
          </p>
          <p className="text-xl font-black text-white">{fmtUSD(activeInvestedBalance)}</p>
          <p className="text-[11px] text-white/35 mt-1">Active invested balance</p>
        </div>
      </div>

      {/* ── 4 Quick Asset Actions: Deposit, Withdraw, Swap, Wallet ── */}
      <div className="grid grid-cols-4 gap-2.5 mb-6">
        {[
          { label: 'Deposit',  Icon: ArrowDownwardOutlined,        primary: true,  onClick: () => navigate('/user/deposit') },
          { label: 'Withdraw', Icon: ArrowUpwardOutlined,          primary: false, onClick: () => setWithdrawOpen(true) },
          { label: 'Swap',     Icon: SwapHorizOutlined,            primary: false, onClick: () => navigate('/user/exchange') },
          { label: 'Wallet',   Icon: AccountBalanceWalletOutlined, primary: false, onClick: () => navigate('/user/wallet-link') },
        ].map(btn => (
          <button
            key={btn.label}
            type="button"
            onClick={btn.onClick}
            className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-2xl border text-xs font-bold transition-all ${
              btn.primary
                ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-500 text-white'
                : 'bg-white/3 hover:bg-emerald-500/10 border-white/8 hover:border-emerald-500/30 text-white/80 hover:text-emerald-400'
            }`}
          >
            <btn.Icon style={{ fontSize: 18 }} />
            <span className="text-[11px]">{btn.label}</span>
          </button>
        ))}
      </div>

      {/* ── Assets / Account Tabs ── */}
      <TabBar
        fullWidth
        active={activeTab}
        onChange={setActiveTab}
        tabs={[
          { key: 'assets',  label: `Assets (${activeHoldings.length})` },
          { key: 'account', label: 'Account' },
        ]}
      />

      {activeTab === 'assets' ? (
        loadingHoldings ? (
          <LoadingState />
        ) : activeHoldings.length === 0 ? (
          <div className="space-y-4">
            <EmptyState
              icon={<AccountBalanceWalletOutlined style={{ fontSize: 28 }} />}
              title="No active deposited assets"
              subtitle="Make a deposit to fund an asset and track its live balance here."
            />
            <button
              type="button"
              onClick={() => navigate('/user/deposit')}
              className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-all"
            >
              Deposit Funds
            </button>
          </div>
        ) : (
          <div className="bg-white/3 border border-white/8 rounded-2xl divide-y divide-white/6 overflow-hidden">
            {activeHoldings.map((h) => {
              const sym = (h.coinSymbol || '').toUpperCase()
              const color = COIN_COLORS[sym] || '#10b981'
              const isUp = (h.pnlUSD || 0) >= 0
              const priceUp = (h.change24h || 0) >= 0

              return (
                <div
                  key={sym}
                  onClick={() => navigate('/user/exchange')}
                  className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/3 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-black flex-shrink-0"
                      style={{ background: `${color}18`, border: `1.5px solid ${color}55`, color }}
                    >
                      {sym.slice(0, 4)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-white">{sym}</p>
                        <span className={`text-[10px] font-bold ${priceUp ? 'text-emerald-400' : 'text-red-400'}`}>
                          {priceUp ? '+' : ''}{(h.change24h || 0).toFixed(2)}%
                        </span>
                      </div>
                      <p className="text-[11px] text-white/35 capitalize truncate">
                        {h.coin || sym} · {h.currentPrice > 0 ? `$${h.currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}` : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-black text-white">{fmtUSD(h.liveValue)}</p>
                    <p className="text-[11px] text-white/40 font-mono">
                      {hideBalances
                        ? '••••'
                        : h.coinUnits > 0
                        ? `${h.coinUnits.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })} ${sym}`
                        : fmtUSD(h.totalDepositedUSD)}
                    </p>
                    <p className={`text-[10px] font-bold ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                      {hideBalances ? '' : `${isUp ? '+' : ''}${h.pnlPct.toFixed(2)}%`}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )
      ) : (
        <div className="space-y-3">
          {[
            {
              label: 'Funding Account',
              desc: 'Available main balance for deposits, swaps & withdrawals',
              value: liveAdjustedBase,
              icon: <AccountBalanceOutlined style={{ fontSize: 18 }} />,
              to: '/user/deposit',
            },
            {
              label: 'HODL Account',
              desc: `${activeLocks.length} active vault lock${activeLocks.length === 1 ? '' : 's'}`,
              value: hodlBalance,
              icon: <LockOutlined style={{ fontSize: 18 }} />,
              to: '/user/vault',
            },
            {
              label: 'Invested Account',
              desc: 'Capital currently deployed in investment plans',
              value: activeInvestedBalance,
              icon: <TrendingUpOutlined style={{ fontSize: 18 }} />,
              to: '/user/investments',
            },
          ].map(acc => {
            const pct = accountTotal > 0 ? (acc.value / accountTotal) * 100 : 0
            return (
              <button
                key={acc.label}
                type="button"
                onClick={() => navigate(acc.to)}
                className="w-full text-left bg-white/3 border border-white/8 hover:border-emerald-500/30 rounded-2xl p-4 transition-all group"
              >
                <div className="flex items-center justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
                      {acc.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">{acc.label}</p>
                      <p className="text-[11px] text-white/40 truncate">{acc.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-black text-white">{fmtUSD(acc.value)}</p>
                      <p className="text-[10px] text-emerald-400/80 font-semibold">{pct.toFixed(1)}%</p>
                    </div>
                    <ChevronRightOutlined style={{ fontSize: 16, color: 'rgba(255,255,255,0.25)' }} />
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/6 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                  />
                </div>
              </button>
            )
          })}
        </div>
      )}

      <CreateWithdrawal open={withdrawOpen} handleClose={() => setWithdrawOpen(false)} />
    </PageShell>
  )
}
