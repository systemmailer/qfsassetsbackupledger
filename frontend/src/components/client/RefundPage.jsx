import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { toast, ToastContainer } from 'react-toastify'
import {
  ReceiptLongOutlined,
  PersonOutlined,
  EmailOutlined,
  PhoneOutlined,
  BadgeOutlined,
  CalendarTodayOutlined,
  AttachMoneyOutlined,
  DescriptionOutlined,
  HistoryOutlined,
  AccessTimeOutlined,
} from '@mui/icons-material'
import { CircularProgress } from '@mui/material'
import useAxiosPrivate from '../../hooks/useAxiosPrivate'
import useAuth from '../../hooks/useAuth'
import baseURL from '../../shared/baseURL'
import {
  PageShell,
  PageHeader,
  TabBar,
  StatusBadge,
  LoadingState,
  EmptyState,
  inputCls,
  labelCls,
  primaryBtnCls,
} from './shared/ClientPageUI'

const SERVICE_TYPES = [
  { key: 'id_me',      label: 'ID.me Request',      desc: 'Identity verification assistance' },
  { key: 'tax_refund', label: 'Tax Refund Inquiry', desc: 'Federal & state tax refund tracking' },
  { key: 'general',    label: 'General Service',    desc: 'Other service requests' },
]

export default function RefundPage() {
  const { auth } = useAuth()
  const axiosPrivate = useAxiosPrivate()
  const [tab, setTab] = useState('request')
  const [serviceType, setServiceType] = useState('id_me')
  const [refunds, setRefunds] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      fullName: `${auth?.user?.firstname || ''} ${auth?.user?.lastname || ''}`.trim(),
      email: auth?.user?.email || '',
      phone: auth?.user?.phone || '',
    }
  })

  const fetchRefunds = async () => {
    setFetching(true)
    try {
      const res = await axiosPrivate.get(`${baseURL}refund/mine`)
      setRefunds(res.data?.refunds || [])
    } catch { /* silent */ }
    finally { setFetching(false) }
  }

  useEffect(() => { if (tab === 'history') fetchRefunds() }, [tab])

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await axiosPrivate.post(`${baseURL}refund`, { ...data, serviceType })
      toast.success('Request submitted successfully!')
      reset({ fullName: data.fullName, email: data.email, phone: data.phone })
      setTab('history')
      fetchRefunds()
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Submission failed')
    } finally { setLoading(false) }
  }

  return (
    <PageShell maxWidth="max-w-4xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<ReceiptLongOutlined style={{ fontSize: 22 }} />}
        title="Refund & Service Requests"
        subtitle="ID.me verification, tax refund tracking, and service inquiries"
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'request', label: 'New Request', icon: <ReceiptLongOutlined style={{ fontSize: 15 }} /> },
          { key: 'history', label: 'My Requests', icon: <HistoryOutlined style={{ fontSize: 15 }} /> },
        ]}
      />

      <AnimatePresence mode="wait">
        {tab === 'request' ? (
          <motion.div
            key="request"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-2xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
              {SERVICE_TYPES.map(s => {
                const active = serviceType === s.key
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setServiceType(s.key)}
                    className={`p-4 rounded-2xl border text-left transition-all duration-200 ${
                      active
                        ? 'bg-emerald-500/10 border-emerald-500/35'
                        : 'bg-white/3 border-white/8 hover:border-white/15 hover:bg-white/5'
                    }`}
                  >
                    <p className={`text-sm font-black mb-1 ${active ? 'text-emerald-400' : 'text-white/75'}`}>{s.label}</p>
                    <p className="text-[11px] text-white/35">{s.desc}</p>
                  </button>
                )
              })}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white/3 border border-white/8 rounded-2xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'fullName', label: 'Full Name', icon: <PersonOutlined style={{ fontSize: 15 }} />, placeholder: 'John Doe', rules: { required: 'Required' } },
                  { name: 'email',    label: 'Email',     icon: <EmailOutlined style={{ fontSize: 15 }} />,  type: 'email', placeholder: 'you@example.com', rules: { required: 'Required' } },
                  { name: 'phone',    label: 'Phone',     icon: <PhoneOutlined style={{ fontSize: 15 }} />,  placeholder: '+1 000 000 0000', rules: { required: 'Required' } },
                  {
                    name: 'lastFourSSN', label: 'Last 4 of SSN', icon: <BadgeOutlined style={{ fontSize: 15 }} />,
                    placeholder: '1234', rules: { required: 'Required', pattern: { value: /^\d{4}$/, message: 'Must be exactly 4 digits' } },
                    maxLength: 4
                  },
                ].map(f => (
                  <div key={f.name}>
                    <label className={labelCls}>{f.label}</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-white/25">{f.icon}</span>
                      <input type={f.type || 'text'} maxLength={f.maxLength} {...register(f.name, f.rules)} className={`${inputCls} pl-9`} placeholder={f.placeholder} />
                    </div>
                    {errors[f.name] && <p className="text-red-400 text-xs mt-1">{errors[f.name].message}</p>}
                  </div>
                ))}
              </div>

              {serviceType === 'tax_refund' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div>
                    <label className={labelCls}>Tax Year</label>
                    <div className="relative">
                      <CalendarTodayOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input {...register('taxYear', { required: serviceType === 'tax_refund' ? 'Tax year is required' : false })} className={`${inputCls} pl-9`} placeholder="2024" />
                    </div>
                    {errors.taxYear && <p className="text-red-400 text-xs mt-1">{errors.taxYear.message}</p>}
                  </div>
                  <div>
                    <label className={labelCls}>Expected Refund Amount (USD)</label>
                    <div className="relative">
                      <AttachMoneyOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input type="number" {...register('expectedRefundAmount', { required: serviceType === 'tax_refund' ? 'Required' : false })} className={`${inputCls} pl-9`} placeholder="1500" />
                    </div>
                    {errors.expectedRefundAmount && <p className="text-red-400 text-xs mt-1">{errors.expectedRefundAmount.message}</p>}
                  </div>
                </div>
              )}

              <div>
                <label className={labelCls}>Additional Details <span className="text-white/20 normal-case font-normal">(optional)</span></label>
                <div className="relative">
                  <DescriptionOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-3.5 pointer-events-none" />
                  <textarea rows={3} {...register('description')} className={`${inputCls} pl-9 resize-none`} placeholder="Provide any additional context..." />
                </div>
              </div>

              <button type="submit" disabled={loading} className={primaryBtnCls}>
                {loading
                  ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Submitting…</>
                  : 'Submit Request'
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
            ) : refunds.length === 0 ? (
              <EmptyState
                icon={<ReceiptLongOutlined style={{ fontSize: 28 }} />}
                title="No requests submitted yet"
                subtitle="Submitted refund and service requests will appear here."
              />
            ) : (
              <div className="space-y-3">
                {refunds.map((r, i) => (
                  <motion.div
                    key={r._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white/3 border border-white/8 rounded-2xl p-4 flex items-start justify-between gap-4 hover:border-white/15 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-white">{r.fullName}</p>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 capitalize">
                          {r.serviceType?.replace('_', ' ')}
                        </span>
                      </div>
                      {r.serviceType === 'tax_refund' && r.taxYear && (
                        <p className="text-xs text-emerald-400 mt-0.5">Tax Year: {r.taxYear} {r.expectedRefundAmount ? `· $${r.expectedRefundAmount}` : ''}</p>
                      )}
                      <div className="flex items-center gap-1.5 mt-2 text-[10px] text-white/30">
                        <AccessTimeOutlined style={{ fontSize: 11 }} />
                        {new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                    <StatusBadge status={r.status} />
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
