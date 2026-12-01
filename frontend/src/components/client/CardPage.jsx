import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { toast, ToastContainer } from 'react-toastify'
import {
  CreditCardOutlined, HistoryOutlined, AccessTimeOutlined,
  ContentCopyOutlined, CheckOutlined,
} from '@mui/icons-material'
import { CircularProgress } from '@mui/material'
import useAxiosPrivate from '../../hooks/useAxiosPrivate'
import baseURL from '../../shared/baseURL'

const CARD_TYPES = ['virtual', 'physical', 'premium']

const STATUS_COLOR = {
  pending:   'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  approved:  'text-blue-400 bg-blue-400/10 border-blue-400/20',
  shipped:   'text-purple-400 bg-purple-400/10 border-purple-400/20',
  delivered: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  rejected:  'text-red-400 bg-red-400/10 border-red-400/20',
}

const inputCls = 'w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/25 focus:outline-none focus:border-[#00f5ff]/50 transition-all duration-200'
const labelCls = 'block mb-1.5 text-[10px] font-bold text-white/40 uppercase tracking-widest'

function CardCodeBlock({ code }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className="mt-3 rounded-xl bg-blue-500/8 border border-blue-500/20 p-3">
      <p className="text-[10px] font-bold text-blue-400/70 uppercase tracking-widest mb-2">Your Card Reference Code</p>
      <div className="flex items-center gap-2">
        <p className="flex-1 font-mono text-base font-black text-blue-300 tracking-widest">{code}</p>
        <button onClick={copy}
          className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 border ${
            copied ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-blue-500/10 border-blue-500/20 text-blue-400 hover:bg-blue-500/20'
          }`}>
          {copied ? <><CheckOutlined style={{ fontSize: 12 }} />Copied</> : <><ContentCopyOutlined style={{ fontSize: 12 }} />Copy</>}
        </button>
      </div>
      <p className="text-[10px] text-white/30 mt-2">Use this code when contacting support about your card.</p>
    </div>
  )
}

export default function CardPage() {
  const axiosPrivate = useAxiosPrivate()
  const [tab, setTab] = useState('submit')
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [cardType, setCardType] = useState('virtual')

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm()
  const isPhysical = cardType !== 'virtual'

  const fetchCards = async () => {
    setFetching(true)
    try {
      const res = await axiosPrivate.get(`${baseURL}card/mine`)
      setCards(res.data?.cards || [])
    } catch { /* silent */ }
    finally { setFetching(false) }
  }

  useEffect(() => { if (tab === 'history') fetchCards() }, [tab])

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await axiosPrivate.post(`${baseURL}card`, { ...data, cardType })
      toast.success('Card request submitted!')
      reset()
      setCardType('virtual')
      setTab('history')
      fetchCards()
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Submission failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-6 md:p-8">
      <ToastContainer theme="dark" />

      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-[#00f5ff]/10 border border-[#00f5ff]/20 flex items-center justify-center">
          <CreditCardOutlined style={{ fontSize: 20, color: '#00f5ff' }} />
        </div>
        <div>
          <h1 className="text-2xl font-black">Card Request</h1>
          <p className="text-xs text-white/40">Request a virtual or physical card</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { key: 'submit',  label: 'Request Card',   icon: <CreditCardOutlined style={{ fontSize: 15 }} /> },
          { key: 'history', label: 'My Requests',    icon: <HistoryOutlined style={{ fontSize: 15 }} /> },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 border ${tab === t.key ? 'bg-[#00f5ff]/10 border-[#00f5ff]/30 text-[#00f5ff]' : 'bg-white/3 border-white/10 text-white/50 hover:text-white hover:bg-white/5'}`}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'submit' ? (
          <motion.div key="submit" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <div className="max-w-2xl">
              <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5 border bg-white/3 border-white/8 rounded-2xl">

                {/* Card type */}
                <div>
                  <label className={labelCls}>Card Type</label>
                  <div className="flex gap-2">
                    {CARD_TYPES.map(t => (
                      <button key={t} type="button" onClick={() => setCardType(t)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all duration-200 border ${cardType === t ? 'bg-[#00f5ff]/15 border-[#00f5ff]/40 text-[#00f5ff]' : 'bg-white/3 border-white/10 text-white/50 hover:border-white/20 hover:text-white'}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className={labelCls}>Full Name</label>
                    <input {...register('fullName', { required: 'Full name is required' })} className={inputCls} placeholder="John Doe" />
                    {errors.fullName && <p className="mt-1 text-xs text-red-400">{errors.fullName.message}</p>}
                  </div>
                  <div>
                    <label className={labelCls}>Email</label>
                    <input type="email" {...register('email', { required: 'Email is required' })} className={inputCls} placeholder="you@example.com" />
                    {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className={labelCls}>Phone</label>
                    <input {...register('phone', { required: 'Phone is required' })} className={inputCls} placeholder="+1 234 567 8900" />
                    {errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone.message}</p>}
                  </div>
                  <div>
                    <label className={labelCls}>Billing Address</label>
                    <input {...register('address', { required: 'Address is required' })} className={inputCls} placeholder="123 Main St, City" />
                    {errors.address && <p className="mt-1 text-xs text-red-400">{errors.address.message}</p>}
                  </div>
                </div>

                {isPhysical && (
                  <div>
                    <label className={labelCls}>Delivery Address</label>
                    <input {...register('deliveryAddress', { required: isPhysical ? 'Delivery address is required for physical cards' : false })}
                      className={inputCls} placeholder="Delivery address (if different)" />
                    {errors.deliveryAddress && <p className="mt-1 text-xs text-red-400">{errors.deliveryAddress.message}</p>}
                  </div>
                )}

                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={loading}
                  className="w-full py-3.5 rounded-xl font-bold text-sm text-[#0a0a0f] bg-[#00f5ff] hover:brightness-110 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2">
                  {loading ? <><CircularProgress size={16} style={{ color: '#0a0a0f' }} /> Submitting…</> : 'Submit Request'}
                </motion.button>
              </form>
            </div>
          </motion.div>
        ) : (
          <motion.div key="history" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {fetching ? (
              <div className="flex justify-center py-16"><CircularProgress style={{ color: '#00f5ff' }} /></div>
            ) : cards.length === 0 ? (
              <div className="py-16 text-center text-white/30">
                <CreditCardOutlined style={{ fontSize: 40, marginBottom: 12 }} />
                <p className="text-sm">No card requests yet</p>
              </div>
            ) : (
              <div className="max-w-2xl space-y-3">
                {cards?.map((c, i) => (
                  <motion.div key={c._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className={`p-4 border rounded-xl transition-all duration-200 ${
                      c.status === 'approved' ? 'bg-blue-500/5 border-blue-500/20' : 'bg-white/3 border-white/8'
                    }`}>

                    {/* Top row */}
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        c.status === 'approved' ? 'bg-blue-500/15 border border-blue-500/30' : 'bg-[#00f5ff]/10 border border-[#00f5ff]/20'
                      }`}>
                        <CreditCardOutlined style={{ fontSize: 18, color: c.status === 'approved' ? '#60a5fa' : '#00f5ff' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white capitalize">{c.cardType} Card</p>
                        <p className="text-xs text-white/40 truncate mt-0.5">{c.fullName} · {c.email}</p>
                        <div className="flex items-center gap-1.5 mt-1 text-[10px] text-white/30">
                          <AccessTimeOutlined style={{ fontSize: 11 }} />
                          {new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border capitalize flex-shrink-0 ${STATUS_COLOR[c.status] || STATUS_COLOR.pending}`}>
                        {c.status}
                      </span>
                    </div>

                    {/* Card code — only when approved */}
                    {c.status === 'approved' && c.cardCode && (
                      <CardCodeBlock code={c.cardCode} />
                    )}

                    {/* Admin notes */}
                    {c.adminNotes && (
                      <p className="mt-3 text-xs text-white/40 italic border-t border-white/5 pt-3">Note: {c.adminNotes}</p>
                    )}

                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
