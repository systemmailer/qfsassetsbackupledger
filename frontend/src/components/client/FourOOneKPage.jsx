import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { toast, ToastContainer } from 'react-toastify'
import {
  SavingsOutlined,
  PersonOutlined,
  EmailOutlined,
  PhoneOutlined,
  BusinessOutlined,
  BadgeOutlined,
  TrendingUpOutlined,
  HistoryOutlined,
  AccessTimeOutlined,
  ElderlyOutlined,
  ShieldOutlined,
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

export default function FourOOneKPage() {
  const { auth } = useAuth()
  const axiosPrivate = useAxiosPrivate()
  const [tab, setTab] = useState('apply')
  const [accountType, setAccountType] = useState('401k')
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      fullName: `${auth?.user?.firstname || ''} ${auth?.user?.lastname || ''}`.trim(),
      email: auth?.user?.email || '',
      phone: auth?.user?.phone || '',
    }
  })

  const fetchApplications = async () => {
    setFetching(true)
    try {
      const res = await axiosPrivate.get(`${baseURL}401k/mine`)
      setApplications(res.data?.applications || [])
    } catch { /* silent */ }
    finally { setFetching(false) }
  }

  useEffect(() => { if (tab === 'history') fetchApplications() }, [tab])

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await axiosPrivate.post(`${baseURL}401k`, { ...data, accountType })
      toast.success('Application submitted successfully!')
      reset({ fullName: data.fullName, email: data.email, phone: data.phone })
      setTab('history')
      fetchApplications()
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Submission failed')
    } finally { setLoading(false) }
  }

  return (
    <PageShell maxWidth="max-w-4xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<SavingsOutlined style={{ fontSize: 22 }} />}
        title="401k / IRA Investment"
        subtitle="Quantum-secured retirement investment accounts"
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'apply',   label: 'Apply',           icon: <SavingsOutlined style={{ fontSize: 15 }} /> },
          { key: 'history', label: 'My Applications', icon: <HistoryOutlined style={{ fontSize: 15 }} /> },
        ]}
      />

      <AnimatePresence mode="wait">
        {tab === 'apply' ? (
          <motion.div
            key="apply"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-2xl space-y-5"
          >
            <InfoBanner icon={<ShieldOutlined style={{ fontSize: 18 }} />}>
              Select either a 401(k) employer-linked plan or an Individual Retirement Account (IRA). Our retirement specialists review applications within 24 hours.
            </InfoBanner>

            <div className="grid grid-cols-2 gap-3">
              {[
                { key: '401k', label: '401(k)', sub: 'For Employees', icon: <BusinessOutlined style={{ fontSize: 22 }} /> },
                { key: 'ira',  label: 'IRA',    sub: 'For Retirees',  icon: <ElderlyOutlined style={{ fontSize: 22 }} /> },
              ].map(t => {
                const active = accountType === t.key
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setAccountType(t.key)}
                    className={`p-4 rounded-2xl border text-left transition-all duration-200 ${
                      active
                        ? 'bg-emerald-500/10 border-emerald-500/35'
                        : 'bg-white/3 border-white/8 hover:border-white/15 hover:bg-white/5'
                    }`}
                  >
                    <div className={`mb-2 ${active ? 'text-emerald-400' : 'text-white/40'}`}>{t.icon}</div>
                    <p className={`text-sm font-black ${active ? 'text-white' : 'text-white/65'}`}>{t.label}</p>
                    <p className="text-xs text-white/35 mt-0.5">{t.sub}</p>
                  </button>
                )
              })}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white/3 border border-white/8 rounded-2xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'fullName',     label: 'Full Name',           icon: <PersonOutlined style={{ fontSize: 15 }} />,     placeholder: 'John Doe',        rules: { required: 'Required' } },
                  { name: 'email',        label: 'Email',               icon: <EmailOutlined style={{ fontSize: 15 }} />,      type: 'email',  placeholder: 'you@example.com', rules: { required: 'Required' } },
                  { name: 'phone',        label: 'Phone',               icon: <PhoneOutlined style={{ fontSize: 15 }} />,      placeholder: '+1 000 000 0000', rules: { required: 'Required' } },
                  { name: 'annualIncome', label: 'Annual Income (USD)', icon: <TrendingUpOutlined style={{ fontSize: 15 }} />, type: 'number', placeholder: '50000',           rules: {} },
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

              {accountType === '401k' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div>
                    <label className={labelCls}>Employer Name</label>
                    <div className="relative">
                      <BusinessOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input {...register('employerName')} className={`${inputCls} pl-9`} placeholder="Acme Corp" />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Employee ID</label>
                    <div className="relative">
                      <BadgeOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input {...register('employeeId')} className={`${inputCls} pl-9`} placeholder="EMP-12345" />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>Monthly Contribution (USD)</label>
                    <input type="number" {...register('contributionAmount')} className={inputCls} placeholder="500" />
                  </div>
                </div>
              )}

              {accountType === 'ira' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div>
                    <label className={labelCls}>Retirement Age</label>
                    <input type="number" {...register('retirementAge')} className={inputCls} placeholder="65" />
                  </div>
                  <div>
                    <label className={labelCls}>IRA Type</label>
                    <select {...register('iraType')} className={`${inputCls} appearance-none`}>
                      <option value="" className="bg-[#0d0d18]">Select type</option>
                      <option value="traditional" className="bg-[#0d0d18]">Traditional IRA</option>
                      <option value="roth" className="bg-[#0d0d18]">Roth IRA</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className={labelCls}>Investment Goal</label>
                <textarea rows={3} {...register('investmentGoal')} className={`${inputCls} resize-none`} placeholder="Describe your retirement investment goals..." />
              </div>

              <button type="submit" disabled={loading} className={primaryBtnCls}>
                {loading
                  ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Submitting…</>
                  : `Apply for ${accountType === '401k' ? '401(k)' : 'IRA'} Account`
                }
              </button>
            </form>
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
            ) : applications.length === 0 ? (
              <EmptyState
                icon={<SavingsOutlined style={{ fontSize: 28 }} />}
                title="No applications yet"
                subtitle="Submit a 401(k) or IRA application to track its status here."
              />
            ) : (
              <div className="space-y-3">
                {applications.map((a, i) => (
                  <motion.div
                    key={a._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white/3 border border-white/8 rounded-2xl p-4 flex items-start justify-between gap-4 hover:border-white/15 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-white">{a.fullName}</p>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                          {a.accountType}
                        </span>
                      </div>
                      <p className="text-xs text-white/40 mt-0.5">{a.email}</p>
                      <div className="flex items-center gap-1.5 mt-2 text-[10px] text-white/30">
                        <AccessTimeOutlined style={{ fontSize: 11 }} />
                        {new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                    <StatusBadge status={a.status} />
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
