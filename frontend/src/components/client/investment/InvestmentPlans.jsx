import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { CircularProgress } from '@mui/material'
import { toast, ToastContainer } from 'react-toastify'
import {
  TrendingUp,
  CheckCircle,
  StarRounded,
  ArrowForward,
} from '@mui/icons-material'
import AuthContext from '../../../context/AuthProvider'
import useFetch from '../../../hooks/useFetch'
import usePost from '../../../hooks/usePost'
import baseURL from '../../../shared/baseURL'
import {
  PageShell,
  PageHeader,
  LoadingState,
  EmptyState,
} from '../shared/ClientPageUI'

const InvestmentPlans = () => {
  const { auth } = useContext(AuthContext)
  const fetch = useFetch()
  const post = usePost()
  const queryClient = useQueryClient()
  const _id = auth?.user?._id

  const { data: plansData, isLoading, isError, isSuccess } = useQuery(
    ['investmentPlans'],
    async () => {
      const res = await fetch(`${baseURL}investmentplan`, auth.accessToken)
      return res.data
    },
    { staleTime: 10000, refetchOnMount: 'always' }
  )

  const { data: clientData } = useQuery(
    ['client-plans', _id],
    async () => {
      const res = await fetch(`${baseURL}client/${_id}`, auth.accessToken)
      return res.data
    },
    { staleTime: 10000, refetchOnMount: 'always' }
  )

  const currentPlan = clientData?.plan

  const { mutate: doUpgrade, isLoading: upgrading, variables: upgradingId } = useMutation(
    async (planId) => {
      const res = await post(`${baseURL}investment/upgrade`, { userId: _id, newPlanId: planId }, auth.accessToken)
      return res.data
    },
    {
      onSuccess: (data) => {
        toast.success(data?.message || 'Upgrade request submitted successfully')
        queryClient.invalidateQueries(['client-plans', _id])
      },
      onError: (err) => toast.error(err?.response?.data?.error || 'Failed to submit upgrade request')
    }
  )

  const plans = plansData?.investmentPlans || []

  return (
    <PageShell maxWidth="max-w-5xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<TrendingUp style={{ fontSize: 22 }} />}
        title="Investment Plans"
        subtitle="Choose a plan that matches your financial goals and earn daily returns"
        action={
          <Link
            to="/user/investments"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white/70 bg-white/5 border border-white/10 hover:text-emerald-400 hover:border-emerald-500/30 transition-all"
          >
            <span>My Investments</span>
            <ArrowForward style={{ fontSize: 14 }} />
          </Link>
        }
      />

      {currentPlan && (
        <div className="flex items-center gap-3 px-4 py-3.5 mb-6 rounded-2xl bg-emerald-500/8 border border-emerald-500/20">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
            <CheckCircle className="text-emerald-400" fontSize="small" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-emerald-400/70 uppercase tracking-widest">Active Plan</p>
            <p className="font-bold text-sm text-white truncate">{currentPlan.name}</p>
          </div>
          <Link
            to="/user/investments"
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 flex-shrink-0"
          >
            View <ArrowForward style={{ fontSize: 14 }} />
          </Link>
        </div>
      )}

      {isLoading && <LoadingState />}
      {isError && (
        <div className="bg-red-500/8 border border-red-500/20 rounded-2xl p-6 text-center text-sm text-red-400">
          Failed to load investment plans.
        </div>
      )}

      {isSuccess && (
        plans.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plans.map((plan) => {
              const isCurrent = currentPlan?._id === plan._id

              return (
                <div
                  key={plan._id}
                  className={`relative bg-white/3 rounded-2xl border overflow-hidden transition-all duration-200 flex flex-col ${
                    isCurrent
                      ? 'border-emerald-500/45 shadow-[0_0_25px_rgba(16,185,129,0.12)]'
                      : 'border-white/8 hover:border-emerald-500/25'
                  }`}
                >
                  <div className={`h-1 ${isCurrent ? 'bg-gradient-to-r from-emerald-400 to-teal-500' : 'bg-white/10'}`} />

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-black text-white">{plan.name}</h3>
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                              <StarRounded style={{ fontSize: 12 }} /> Current
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-white/40 mt-1">
                          {plan.noOfTimes} trade{plan.noOfTimes > 1 ? 's' : ''} daily · {plan.duration} days
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-3xl font-black text-emerald-400 leading-none">{plan.interest}%</p>
                        <p className="text-[10px] text-white/35 uppercase tracking-wider mt-1">daily return</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-5">
                      {[
                        { label: 'Min Deposit', value: `$${plan.minAmount?.toLocaleString()}` },
                        { label: 'Max Deposit', value: `$${plan.maxAmount?.toLocaleString()}` },
                        { label: 'Earnings',    value: 'Daily' },
                      ].map((s, j) => (
                        <div key={j} className="px-3 py-2.5 rounded-xl bg-white/3 border border-white/6 text-center">
                          <p className="text-[10px] text-white/35 uppercase tracking-wider mb-0.5">{s.label}</p>
                          <p className="font-bold text-xs text-white">{s.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-auto">
                      {isCurrent ? (
                        <button
                          disabled
                          className="w-full inline-flex items-center justify-center gap-2 border border-emerald-500/25 text-emerald-400/70 font-bold text-xs py-3 rounded-xl cursor-not-allowed bg-emerald-500/5"
                        >
                          <CheckCircle fontSize="small" /> Already on this Plan
                        </button>
                      ) : currentPlan ? (
                        <button
                          onClick={() => doUpgrade(plan._id)}
                          disabled={upgrading && upgradingId === plan._id}
                          className="w-full inline-flex items-center justify-center gap-2 border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold text-xs py-3 rounded-xl transition-all duration-200 disabled:opacity-50"
                        >
                          {upgrading && upgradingId === plan._id
                            ? <><CircularProgress size={14} style={{ color: '#10b981' }} /> Requesting…</>
                            : 'Request Upgrade'
                          }
                        </button>
                      ) : (
                        <Link
                          to={`/user/investmentplan/${plan._id}`}
                          className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-xl transition-all duration-200"
                        >
                          <TrendingUp fontSize="small" /> Get Started
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <EmptyState
            icon={<TrendingUp style={{ fontSize: 28 }} />}
            title="No investment plans available"
            subtitle="Check back soon for available investment tiers."
          />
        )
      )}
    </PageShell>
  )
}

export default InvestmentPlans
