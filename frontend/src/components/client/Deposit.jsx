import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast, ToastContainer } from 'react-toastify'
import { CircularProgress } from '@mui/material'
import {
  DoneAllOutlined,
  ShieldOutlined,
  WarningAmberOutlined,
  ArrowForwardOutlined,
  AccountBalanceWalletOutlined,
  QrCode2Outlined,
} from '@mui/icons-material'
import AuthContext from '../../context/AuthProvider'
import useAxiosPrivate from '../../hooks/useAxiosPrivate'
import baseURL from '../../shared/baseURL'
import {
  PageShell,
  PageHeader,
  CopyButton,
  LoadingState,
  primaryBtnCls,
} from './shared/ClientPageUI'

export default function DepositFlow() {
  const { auth } = useContext(AuthContext)
  const axiosPrivate = useAxiosPrivate()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [selectedMethod, setSelectedMethod] = useState(null)
  const [amount, setAmount] = useState('')
  const [amountError, setAmountError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [txRef, setTxRef] = useState('')

  const { data: methodsData, isLoading: methodsLoading, isError: methodsError, refetch: refetchMethods } = useQuery(
    ['depositmethods', auth?.accessToken],
    async () => {
      const res = await axiosPrivate.get(`${baseURL}depositmethod`)
      return res.data
    },
    { enabled: !!auth?.accessToken, staleTime: 10000, refetchOnMount: 'always', retry: 1 }
  )

  const allMethods = methodsData?.depositMethods || []
  const cryptoMethods = allMethods.filter(m => m.type !== 'wire' && m.type !== 'bank')

  const createDeposit = async () => {
    setIsLoading(true)
    try {
      await axiosPrivate.post(`${baseURL}deposit`, {
        amount,
        depositMethod: selectedMethod._id,
        user: auth?.user?._id,
      }, { headers: { Authorization: `Bearer ${auth?.accessToken}` } })
    } catch (err) {
      setIsLoading(false)
      throw err
    }
  }

  const { mutate } = useMutation(createDeposit, {
    onSuccess: () => {
      setIsLoading(false)
      queryClient.invalidateQueries('deposits')
      setTxRef('TNX' + Date.now().toString().slice(-8))
      setSubmitted(true)
    },
    onError: (err) => {
      setIsLoading(false)
      toast.error(err?.response?.data?.error || err?.response?.data?.message || 'Something went wrong')
    },
  })

  const handleCommit = () => {
    if (!selectedMethod) return toast.error('Please select a deposit asset')
    const amt = parseFloat(amount)
    if (!amount || isNaN(amt)) return setAmountError('Please enter a valid amount')
    if (amt < selectedMethod.minAmount) return setAmountError(`Minimum is $${selectedMethod.minAmount}`)
    if (amt > selectedMethod.maxAmount) return setAmountError(`Maximum is $${selectedMethod.maxAmount?.toLocaleString()}`)
    setAmountError('')
    mutate()
  }

  if (submitted) return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="bg-white/3 border border-white/8 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-5">
            <DoneAllOutlined style={{ fontSize: 32, color: '#10b981' }} />
          </div>
          <h2 className="text-xl font-black text-white mb-1">Deposit Submitted</h2>
          <p className="text-xs font-mono text-emerald-400 mb-4">{txRef}</p>
          <p className="text-xs text-white/40 leading-relaxed mb-6">
            Your deposit is being processed. Balance will update after 1–3 network confirmations.
          </p>
          <div className="bg-white/3 border border-white/8 rounded-xl p-4 mb-6 text-left">
            <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2">Send to address</p>
            <div className="flex items-center gap-2">
              <p className="flex-1 font-mono text-xs text-white/70 break-all leading-relaxed">{selectedMethod?.value}</p>
              <CopyButton text={selectedMethod?.value || ''} small />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/user/transactions')}
              className="flex-1 py-3 rounded-xl text-sm font-bold text-white/60 bg-white/5 border border-white/10 hover:bg-white/8 transition-all">
              Transactions
            </button>
            <button onClick={() => navigate('/user')}
              className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-all">
              Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <PageShell maxWidth="max-w-5xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<AccountBalanceWalletOutlined style={{ fontSize: 22 }} />}
        title="Deposit Funds"
        subtitle="Select an asset and send funds to the provided address"
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Asset rail */}
        <div className="lg:col-span-2">
          <p className="text-[10px] font-bold text-white/35 uppercase tracking-widest mb-3">Select Asset</p>

          {methodsLoading ? (
            <LoadingState />
          ) : methodsError ? (
            <div className="bg-red-500/8 border border-red-500/20 rounded-2xl text-center py-8 px-4 space-y-3">
              <p className="text-red-400 text-xs font-semibold">Unable to load deposit methods.</p>
              <button
                type="button"
                onClick={() => refetchMethods()}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-white/8 hover:bg-white/15 text-white transition-colors"
              >
                Retry
              </button>
            </div>
          ) : cryptoMethods.length === 0 ? (
            <div className="bg-white/3 border border-white/8 rounded-2xl text-center py-12 text-white/30 text-sm">
              No assets available
            </div>
          ) : (
            <div className="space-y-2">
              {cryptoMethods.map(m => {
                const active = selectedMethod?._id === m._id
                return (
                  <button key={m._id} onClick={() => { setSelectedMethod(m); setAmountError('') }}
                    className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all duration-200 ${
                      active
                        ? 'bg-emerald-500/10 border-emerald-500/35'
                        : 'bg-white/3 border-white/8 hover:border-white/15 hover:bg-white/5'
                    }`}>
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-black transition-all ${
                      active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/8 text-white/50'
                    }`}>
                      {m.coinSymbol?.slice(0, 3) || m.name?.slice(0, 3)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold truncate ${active ? 'text-white' : 'text-white/70'}`}>
                        {m.name}
                      </p>
                      <p className="text-[10px] text-white/30 mt-0.5">
                        ${m.minAmount} – ${m.maxAmount?.toLocaleString()}
                      </p>
                    </div>
                    {active && <div className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Right: Deposit panel */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white/3 border border-white/8 rounded-2xl p-6">
            <p className="text-[10px] font-bold text-white/35 uppercase tracking-widest mb-4">Amount</p>
            <div className="relative mb-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 text-lg font-bold">$</span>
              <input
                type="number" step="0.01" value={amount}
                onChange={e => { setAmount(e.target.value); setAmountError('') }}
                placeholder="0.00"
                className="w-full pl-8 pr-16 py-4 rounded-xl bg-white/5 border border-white/10 text-white text-2xl font-black placeholder-white/15 focus:outline-none focus:border-emerald-500/50 transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-white/30">USD</span>
            </div>

            {amountError && (
              <div className="flex items-center gap-1.5 mt-2">
                <WarningAmberOutlined style={{ fontSize: 13, color: '#ef4444' }} />
                <p className="text-xs text-red-400">{amountError}</p>
              </div>
            )}
            {selectedMethod && !amountError && (
              <p className="text-[11px] text-white/30 mt-2">
                Min ${selectedMethod.minAmount} · Max ${selectedMethod.maxAmount?.toLocaleString()} USD
              </p>
            )}

            <div className="flex gap-2 mt-4">
              {[100, 500, 1000, 5000].map(v => (
                <button key={v} onClick={() => { setAmount(String(v)); setAmountError('') }}
                  className="flex-1 py-2 rounded-lg text-xs font-bold text-white/45 bg-white/5 border border-white/8 hover:border-emerald-500/30 hover:text-emerald-400 hover:bg-emerald-500/5 transition-all duration-200">
                  ${v >= 1000 ? `${v / 1000}k` : v}
                </button>
              ))}
            </div>
          </div>

          {selectedMethod ? (
            <div className="bg-white/3 border border-white/8 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[10px] font-bold text-white/35 uppercase tracking-widest">Send To Address</p>
                {selectedMethod.network && (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                    {selectedMethod.network}
                  </span>
                )}
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/3 border border-white/8 mb-4">
                <p className="flex-1 font-mono text-xs text-white/75 break-all leading-relaxed">{selectedMethod.value}</p>
                <CopyButton text={selectedMethod.value} />
              </div>

              {selectedMethod.qrCode && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/8 mb-4">
                  <QrCode2Outlined style={{ fontSize: 16, color: 'rgba(255,255,255,0.3)' }} />
                  <p className="text-xs text-white/40 flex-1">QR code available</p>
                  <img src={selectedMethod.qrCode} alt="QR" className="w-10 h-10 rounded" />
                </div>
              )}

              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/15">
                <WarningAmberOutlined style={{ fontSize: 14, color: '#f59e0b', flexShrink: 0, marginTop: 1 }} />
                <p className="text-[11px] text-white/45 leading-relaxed">
                  Only send <span className="text-amber-400 font-semibold">{selectedMethod.coinSymbol || selectedMethod.name}</span> on the{' '}
                  <span className="text-amber-400 font-semibold">{selectedMethod.network || selectedMethod.name}</span> network.
                  Sending the wrong asset will result in permanent loss.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white/3 border border-dashed border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[140px] text-center">
              <AccountBalanceWalletOutlined style={{ fontSize: 28, color: 'rgba(255,255,255,0.12)', marginBottom: 10 }} />
              <p className="text-sm text-white/25">Select an asset to see the deposit address</p>
            </div>
          )}

          <div className="bg-white/3 border border-white/8 rounded-2xl p-6">
            <div className="space-y-0 mb-5 divide-y divide-white/5">
              {[
                { label: 'Asset',   value: selectedMethod?.name || '—' },
                { label: 'Network', value: selectedMethod?.network || '—' },
                { label: 'Amount',  value: amount ? `$${parseFloat(amount).toFixed(2)}` : '$0.00', highlight: !!amount },
                { label: 'Fee',     value: 'None', color: 'text-emerald-400' },
              ].map(r => (
                <div key={r.label} className="flex items-center justify-between py-2.5">
                  <span className="text-xs text-white/35">{r.label}</span>
                  <span className={`text-sm font-bold ${r.color || (r.highlight ? 'text-white' : 'text-white/40')}`}>
                    {r.value}
                  </span>
                </div>
              ))}
            </div>

            <button onClick={handleCommit} disabled={isLoading || !selectedMethod} className={primaryBtnCls}>
              {isLoading
                ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Processing…</>
                : <><ArrowForwardOutlined style={{ fontSize: 16 }} /> Confirm Deposit</>
              }
            </button>

            <div className="flex items-start gap-2 mt-4">
              <ShieldOutlined style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', marginTop: 1 }} />
              <p className="text-[10px] text-white/25 leading-relaxed">
                Deposits are secured by QFS quantum-grade encryption. Funds are credited after network confirmation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  )
}
