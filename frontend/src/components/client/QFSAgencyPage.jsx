import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { toast, ToastContainer } from 'react-toastify'
import {
  AccountBalanceOutlined,
  PersonOutlined,
  EmailOutlined,
  PhoneOutlined,
  AttachMoneyOutlined,
  HomeOutlined,
  DescriptionOutlined,
  LinkOutlined,
  HistoryOutlined,
  AccessTimeOutlined,
  VerifiedUserOutlined,
  ShieldOutlined,
  TrendingUpOutlined,
  CheckCircleOutlined,
  WarningAmberOutlined,
  InfoOutlined,
  CurrencyBitcoinOutlined,
} from '@mui/icons-material'
import { CircularProgress } from '@mui/material'
import useAxiosPrivate from '../../hooks/useAxiosPrivate'
import useAuth from '../../hooks/useAuth'
import baseURL from '../../shared/baseURL'
import {
  PageShell,
  PageHeader,
  TabBar,
  InfoBanner,
  StatusBadge,
  LoadingState,
  EmptyState,
  inputCls,
  labelCls,
  primaryBtnCls,
} from './shared/ClientPageUI'

function ScamAlertPanel() {
  const scamTypes = [
    { label: 'Fake QFS Portals', change: '+32%' },
    { label: 'TRB Scams',        change: '+18%' },
    { label: 'MedBed Fraud',     change: '+12%' },
  ]
  const stats = [
    { label: 'Cases Processed', value: '1,243' },
    { label: 'Avg. Resolution', value: '14–21 days' },
    { label: 'Success Rate',    value: '78%' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white/3 border border-white/8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <ShieldOutlined style={{ fontSize: 18, color: '#10b981' }} />
          </div>
          <div>
            <p className="text-sm font-black text-white">Scam Alert System</p>
            <p className="text-[10px] text-white/35">Real-time threat monitoring</p>
          </div>
        </div>
        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 tracking-widest">
          SECURE
        </span>
      </div>

      <div className="rounded-2xl bg-white/3 border border-white/8 overflow-hidden">
        <div className="px-4 py-3 border-b border-white/8 flex items-center gap-2">
          <WarningAmberOutlined style={{ fontSize: 14, color: '#f59e0b' }} />
          <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Recent Scam Reports</p>
        </div>
        <div className="divide-y divide-white/5">
          {scamTypes.map((s, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                <span className="text-sm text-white/75">{s.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <TrendingUpOutlined style={{ fontSize: 13, color: '#f87171' }} />
                <span className="text-xs font-bold text-red-400">{s.change}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white/3 border border-white/8 overflow-hidden">
        <div className="px-4 py-3 border-b border-white/8 flex items-center gap-2">
          <CheckCircleOutlined style={{ fontSize: 14, color: '#10b981' }} />
          <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Recovery Stats</p>
        </div>
        <div className="divide-y divide-white/5">
          {stats.map((s, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-3">
              <span className="text-xs text-white/45">{s.label}</span>
              <span className="text-sm font-black text-white">{s.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(6,78,59,0.45) 0%, rgba(255,255,255,0.03) 100%)',
          border: '1px solid rgba(16,185,129,0.2)',
        }}
      >
        <div className="px-4 py-3 border-b border-white/8 flex items-center gap-2">
          <InfoOutlined style={{ fontSize: 14, color: '#10b981' }} />
          <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest">Inspection Fee</p>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/50">Standard Fee</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-white">$1,000</span>
              <button
                type="button"
                className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 transition-all duration-200"
              >
                Negotiate
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] text-white/35">Payable in:</span>
            {['TRB', 'BTC', 'Credit Card'].map((label) => (
              <span
                key={label}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
              >
                {label}
              </span>
            ))}
          </div>

          <div className="h-px bg-white/8" />

          <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/8 border border-amber-500/20">
            <WarningAmberOutlined style={{ fontSize: 13, color: '#f59e0b', flexShrink: 0, marginTop: 1 }} />
            <p className="text-[10px] text-white/55 leading-relaxed">
              The $1,000 inspection fee is <span className="text-amber-400 font-semibold">non-refundable</span> regardless of recovery outcome. This covers investigation, blockchain tracing, and legal coordination costs.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: <ShieldOutlined style={{ fontSize: 15 }} />,          label: 'Encrypted' },
          { icon: <VerifiedUserOutlined style={{ fontSize: 15 }} />,    label: 'Certified' },
          { icon: <CurrencyBitcoinOutlined style={{ fontSize: 15 }} />, label: 'Crypto-Native' },
        ].map((t, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/3 border border-white/8">
            <span className="text-emerald-400">{t.icon}</span>
            <span className="text-[10px] text-white/45 font-semibold">{t.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function QFSAgencyPage() {
  const { auth } = useAuth()
  const axiosPrivate = useAxiosPrivate()
  const [tab, setTab] = useState('report')
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: `${auth?.user?.firstname || ''} ${auth?.user?.lastname || ''}`.trim(),
      email: auth?.user?.email || '',
      phone: auth?.user?.phone || '',
      acceptTerms: false,
    }
  })

  const fetchReports = async () => {
    setFetching(true)
    try {
      const res = await axiosPrivate.get(`${baseURL}qfsagency/mine`)
      setReports(res.data?.reports || [])
    } catch { /* silent */ }
    finally { setFetching(false) }
  }

  useEffect(() => { if (tab === 'history') fetchReports() }, [tab])

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await axiosPrivate.post(`${baseURL}qfsagency`, data)
      toast.success('Scam report submitted. Our recovery team will contact you.')
      reset({ name: data.name, email: data.email, phone: data.phone, acceptTerms: false })
      setTab('history')
      fetchReports()
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Submission failed')
    } finally { setLoading(false) }
  }

  return (
    <PageShell maxWidth="max-w-5xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<AccountBalanceOutlined style={{ fontSize: 22 }} />}
        title="QFS Agency — Scam Recovery"
        subtitle="Report crypto fraud and initiate asset recovery"
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'report',  label: 'File Report', icon: <ShieldOutlined style={{ fontSize: 15 }} /> },
          { key: 'history', label: 'My Reports',  icon: <HistoryOutlined style={{ fontSize: 15 }} /> },
        ]}
      />

      <AnimatePresence mode="wait">
        {tab === 'report' ? (
          <motion.div
            key="report"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-5 gap-6"
          >
            <div className="lg:col-span-3 space-y-5">
              <InfoBanner icon={<VerifiedUserOutlined style={{ fontSize: 18 }} />}>
                Our QFS recovery specialists work to trace and recover scammed digital assets. All reports are treated with strict confidentiality. Recovery success depends on the nature and timing of the scam.
              </InfoBanner>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white/3 border border-white/8 rounded-2xl p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { name: 'name',          label: 'Full Name',            icon: <PersonOutlined style={{ fontSize: 15 }} />,      placeholder: 'John Doe',        rules: { required: 'Required' } },
                    { name: 'email',         label: 'Email',                icon: <EmailOutlined style={{ fontSize: 15 }} />,       type: 'email',  placeholder: 'you@example.com', rules: { required: 'Required' } },
                    { name: 'phone',         label: 'Phone',                icon: <PhoneOutlined style={{ fontSize: 15 }} />,       placeholder: '+1 000 000 0000', rules: { required: 'Required' } },
                    { name: 'amountScammed', label: 'Amount Scammed (USD)', icon: <AttachMoneyOutlined style={{ fontSize: 15 }} />, type: 'number', placeholder: '0.00',            rules: { required: 'Required', min: { value: 1, message: 'Must be > 0' } } },
                  ].map(f => (
                    <div key={f.name}>
                      <label className={labelCls}>{f.label}</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-white/25">{f.icon}</span>
                        <input type={f.type || 'text'} {...register(f.name, f.rules)} className={`${inputCls} pl-9`} placeholder={f.placeholder} />
                      </div>
                      {errors[f.name] && <p className="text-red-400 text-xs mt-1">{errors[f.name].message}</p>}
                    </div>
                  ))}
                </div>

                <div>
                  <label className={labelCls}>Your Address</label>
                  <div className="relative">
                    <HomeOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input {...register('address', { required: 'Address is required' })} className={`${inputCls} pl-9`} placeholder="123 Main St, City, State" />
                  </div>
                  {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address.message}</p>}
                </div>

                <div>
                  <label className={labelCls}>Scam Website URL <span className="text-white/20 normal-case font-normal">(optional)</span></label>
                  <div className="relative">
                    <LinkOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input {...register('scamWebsiteUrl')} className={`${inputCls} pl-9`} placeholder="https://scam-site.com" />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Describe the Scam</label>
                  <div className="relative">
                    <DescriptionOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-3.5 pointer-events-none" />
                    <textarea
                      rows={4}
                      {...register('description', { required: 'Description is required' })}
                      className={`${inputCls} pl-9 resize-none`}
                      placeholder="Describe how the scam occurred, platforms used, dates, wallet addresses involved..."
                    />
                  </div>
                  {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
                </div>

                <label className="flex items-start gap-3 cursor-pointer p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 hover:bg-amber-500/8 transition-all duration-200">
                  <input
                    type="checkbox"
                    {...register('acceptTerms', { required: 'You must accept the terms to proceed' })}
                    className="mt-0.5 w-4 h-4 flex-shrink-0 rounded border-white/20 bg-white/5 accent-emerald-500 cursor-pointer"
                  />
                  <span className="text-xs text-white/60 leading-relaxed">
                    I certify that the information provided is accurate and agree to the{' '}
                    <span className="text-amber-400 font-bold">$1,000 inspection fee</span>.{' '}
                    I understand this fee is{' '}
                    <span className="text-amber-400 font-bold">non-refundable</span>{' '}
                    regardless of recovery outcome. I authorize QFS Agency to investigate this case on my behalf.
                  </span>
                </label>
                {errors.acceptTerms && <p className="text-red-400 text-xs">{errors.acceptTerms.message}</p>}

                <button type="submit" disabled={loading} className={primaryBtnCls}>
                  {loading
                    ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Submitting…</>
                    : 'Submit Recovery Report'
                  }
                </button>
              </form>
            </div>

            <div className="lg:col-span-2">
              <ScamAlertPanel />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-2xl"
          >
            {fetching ? (
              <LoadingState />
            ) : reports.length === 0 ? (
              <EmptyState
                icon={<AccountBalanceOutlined style={{ fontSize: 28 }} />}
                title="No reports filed yet"
                subtitle="Submitted recovery reports will appear here."
              />
            ) : (
              <div className="space-y-3">
                {reports.map((r, i) => (
                  <motion.div
                    key={r._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white/3 border border-white/8 rounded-2xl p-4 hover:border-white/15 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white">{r.name}</p>
                        <p className="text-xs text-amber-400 font-semibold mt-0.5">${Number(r.amountScammed).toLocaleString()} scammed</p>
                        <p className="text-xs text-white/45 mt-1 line-clamp-2">{r.description}</p>
                        <div className="flex items-center gap-1.5 mt-2 text-[10px] text-white/30">
                          <AccessTimeOutlined style={{ fontSize: 11 }} />
                          {new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  )
}
