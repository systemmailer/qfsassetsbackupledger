import { useState, useContext } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { CircularProgress } from '@mui/material'
import { toast, ToastContainer } from 'react-toastify'
import {
  ArrowBack,
  TrendingUp,
  AccountBalanceWallet,
  CheckCircle,
  ArrowForward,
} from '@mui/icons-material'
import AuthContext from '../../../context/AuthProvider'
import useFetch from '../../../hooks/useFetch'
import usePost from '../../../hooks/usePost'
import baseURL from '../../../shared/baseURL'
import {
  PageShell,
  CopyButton,
  LoadingState,
  inputCls,
  labelCls,
  primaryBtnCls,
} from '../shared/ClientPageUI'

const InvestmentPlanDetails = () => {
  const { id } = useParams()
  const { auth } = useContext(AuthContext)
  const fetch = useFetch()
  const post = usePost()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [mode, setMode] = useState(null)
  const [amount, setAmount] = useState('')
  const [amountError, setAmountError] = useState('')
  const [selectedMethod, setSelectedMethod] = useState(null)
  const [step, setStep] = useState(1)

  const { data: plan, isLoading: planLoading } = useQuery(
    ['investmentPlan', id],
    async () => {
      const res = await fetch(`${baseURL}investmentplan/${id}`, auth.accessToken)
      return res.data
    },
    { staleTime: 10000, refetchOnMount: 'always' }
  )

  const { data: methodsData } = useQuery(
    ['depositmethods-invest'],
    async () => {
      const res = await fetch(`${baseURL}depositmethod`, auth.accessToken)
      return res.data
    },
    { staleTime: 10000, refetchOnMount: 'always' }
  )

  const { data: clientData } = useQuery(
    ['client-invest', auth?.user?._id],
    async () => {
      const res = await fetch(`${baseURL}client/${auth?.user?._id}`, auth.accessToken)
      return res.data
    },
    { staleTime: 10000, refetchOnMount: 'always' }
  )

  const methods = methodsData?.depositMethods || []
  const investmentBalance = clientData?.investmentBalance ?? auth?.user?.investmentBalance ?? 0
  const currentPlanId = clientData?.plan?._id || clientData?.plan
  const isCurrentPlan = currentPlanId && currentPlanId.toString() === id

  const validateAmount = () => {
    const amt = parseFloat(amount)
    if (!amount || isNaN(amt)) { setAmountError('Please enter a valid amount'); return false }
    if (amt < plan?.minAmount) { setAmountError(`Minimum investment is $${plan?.minAmount?.toLocaleString()}`); return false }
    if (amt > plan?.maxAmount) { setAmountError(`Maximum investment is $${plan?.maxAmount?.toLocaleString()}`); return false }
    if (mode === 'balance' && amt > investmentBalance) { setAmountError('Insufficient investment balance'); return false }
    setAmountError('')
    return true
  }

  const { mutate: investFromBalance, isLoading: investingBalance } = useMutation(
    async () => {
      await post(`${baseURL}investment/invest-from-balance`, {
        amount: parseFloat(amount),
        user: auth?.user?._id,
        investmentPlan: id
      }, auth.accessToken)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('transactions')
        setStep(3)
      },
      onError: (err) => toast.error(err?.response?.data?.error || 'Investment failed')
    }
  )

  const { mutate: investViaDeposit, isLoading: investingDeposit } = useMutation(
    async () => {
      const formData = new FormData()
      formData.append('amount', parseFloat(amount))
      formData.append('depositMethod', selectedMethod._id)
      formData.append('investmentPlan', id)
      formData.append('user', auth?.user?._id)
      await post(`${baseURL}investment`, formData, auth.accessToken)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('transactions')
        setStep(3)
      },
      onError: (err) => toast.error(err?.response?.data?.error || 'Investment failed')
    }
  )

  const handleContinue = () => {
    if (!validateAmount()) return
    if (mode === 'deposit' && !selectedMethod) return toast.error('Please select a payment method')
    if (mode === 'balance') investFromBalance()
    else investViaDeposit()
  }

  if (planLoading) return (
    <PageShell maxWidth="max-w-2xl">
      <LoadingState />
    </PageShell>
  )

  return (
    <PageShell maxWidth="max-w-2xl">
      <ToastContainer theme="dark" />

      <button
        onClick={() => step > 1 ? setStep(s => s - 1) : navigate(-1)}
        className="inline-flex items-center gap-1.5 mb-5 text-xs font-semibold text-white/40 hover:text-emerald-400 transition-colors"
      >
        <ArrowBack style={{ fontSize: 15 }} /> {step === 1 ? 'Back to Plans' : 'Back'}
      </button>

      {/* Plan summary card */}
      <div
        className="rounded-2xl p-6 text-white mb-6 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 55%, #0a0a0f 100%)', border: '1px solid rgba(16,185,129,0.25)' }}
      >
        <p className="text-[10px] font-bold tracking-widest uppercase text-emerald-300/70 mb-2">Selected Plan</p>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-white">{plan?.name}</h2>
            <p className="text-xs text-white/60 mt-0.5">{plan?.noOfTimes} trade{plan?.noOfTimes > 1 ? 's' : ''} daily · {plan?.duration} days</p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-black text-emerald-400 leading-none">{plan?.interest}%</p>
            <p className="text-[10px] text-white/60 uppercase tracking-wider mt-1">daily return</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-5">
          <div className="bg-black/25 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs">
            <p className="text-white/50 text-[10px] uppercase tracking-wider mb-0.5">Minimum</p>
            <p className="font-bold text-white">${plan?.minAmount?.toLocaleString()}</p>
          </div>
          <div className="bg-black/25 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs">
            <p className="text-white/50 text-[10px] uppercase tracking-wider mb-0.5">Maximum</p>
            <p className="font-bold text-white">${plan?.maxAmount?.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="bg-white/3 rounded-2xl border border-white/8 p-6">
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-base font-black text-white mb-2">How would you like to invest?</h3>

            {[
              {
                key: 'balance',
                icon: <AccountBalanceWallet className="text-emerald-400" />,
                title: 'Invest from Investment Balance',
                desc: isCurrentPlan
                  ? 'You are already on this plan.'
                  : `Use your investment account balance. Available: $${investmentBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                disabled: isCurrentPlan || investmentBalance <= 0
              },
              {
                key: 'deposit',
                icon: <TrendingUp className="text-emerald-400" />,
                title: 'Invest via Deposit',
                desc: 'Send funds directly via crypto or bank transfer to fund this investment.',
                disabled: false
              },
            ].map((opt) => (
              <button
                key={opt.key}
                onClick={() => { if (!opt.disabled) { setMode(opt.key); setStep(2) } }}
                disabled={opt.disabled}
                className={`w-full flex items-center gap-4 px-4 py-4 rounded-xl border transition-all duration-200 text-left ${
                  opt.disabled
                    ? 'border-white/6 opacity-45 cursor-not-allowed bg-white/2'
                    : 'border-white/8 bg-white/3 hover:border-emerald-500/35 hover:bg-emerald-500/8'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  {opt.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-white">{opt.title}</p>
                  <p className="text-xs text-white/40 mt-0.5">{opt.desc}</p>
                </div>
                <ArrowForward fontSize="small" className="text-white/25 flex-shrink-0" />
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h3 className="text-base font-black text-white">
              {mode === 'balance' ? 'Invest from Investment Balance' : 'Invest via Deposit'}
            </h3>

            {mode === 'deposit' && (
              <div>
                <label className={labelCls}>Select Payment Method</label>
                <div className="space-y-2">
                  {methods.map((m) => {
                    const active = selectedMethod?._id === m._id
                    return (
                      <button
                        key={m._id}
                        type="button"
                        onClick={() => setSelectedMethod(m)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200 ${
                          active
                            ? 'border-emerald-500/40 bg-emerald-500/10'
                            : 'border-white/8 bg-white/3 hover:border-white/15'
                        }`}
                      >
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-xs flex-shrink-0 ${
                          active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/8 text-white/50'
                        }`}>
                          {m.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="text-left flex-1 min-w-0">
                          <p className="font-bold text-sm text-white">{m.name}</p>
                          <p className="text-[11px] text-white/35">${m.minAmount} – ${m.maxAmount?.toLocaleString()}</p>
                        </div>
                        {active && <CheckCircle fontSize="small" className="text-emerald-400" />}
                      </button>
                    )
                  })}
                </div>

                {selectedMethod && (
                  <div className="mt-3 p-4 rounded-xl bg-white/3 border border-white/8">
                    <p className={labelCls}>Wallet Address</p>
                    <div className="flex items-center gap-2 p-3 bg-white/5 rounded-xl border border-white/10">
                      <p className="flex-1 font-mono text-xs text-white/80 break-all">{selectedMethod.value}</p>
                      <CopyButton text={selectedMethod.value || ''} small />
                    </div>
                    {selectedMethod.description && (
                      <p className="mt-2 text-xs text-amber-400/90">{selectedMethod.description}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className={labelCls}>Investment Amount (USD)</label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setAmountError('') }}
                placeholder={`Min $${plan?.minAmount?.toLocaleString()} · Max $${plan?.maxAmount?.toLocaleString()}`}
                className={inputCls}
              />
              {amountError && <p className="mt-1.5 text-xs text-red-400">{amountError}</p>}
              {mode === 'balance' && (
                <p className="mt-1.5 text-xs text-white/40">
                  Investment balance:{' '}
                  <span className={`font-bold ${investmentBalance <= 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    ${investmentBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </p>
              )}
            </div>

            <button
              onClick={handleContinue}
              disabled={investingBalance || investingDeposit}
              className={primaryBtnCls}
            >
              {(investingBalance || investingDeposit)
                ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Processing…</>
                : <><TrendingUp fontSize="small" /> Confirm Investment</>
              }
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="text-center space-y-5 py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto">
              <CheckCircle className="text-emerald-400" fontSize="large" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white mb-2">Investment Placed!</h3>
              <p className="text-xs text-white/50 leading-relaxed">
                Your investment of <span className="font-bold text-white">${parseFloat(amount).toFixed(2)}</span> in{' '}
                <span className="font-bold text-emerald-400">{plan?.name}</span> has been submitted successfully.
                {mode === 'deposit' && ' Please send the exact amount to the address provided.'}
              </p>
            </div>
            {mode === 'deposit' && selectedMethod && (
              <div className="p-4 rounded-xl bg-white/3 border border-white/8 text-left">
                <p className={labelCls}>Send To</p>
                <div className="flex items-center gap-2 p-3 bg-white/5 rounded-xl border border-white/10">
                  <p className="flex-1 font-mono text-xs text-white/80 break-all">{selectedMethod.value}</p>
                  <CopyButton text={selectedMethod.value || ''} small />
                </div>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/user/investments"
                className="flex-1 py-3 rounded-xl border border-white/10 bg-white/5 text-white/70 hover:text-white font-bold text-xs text-center transition-colors"
              >
                View Investments
              </Link>
              <Link
                to="/user"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-xl transition-colors"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  )
}

export default InvestmentPlanDetails
