import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { toast, ToastContainer } from 'react-toastify'
import { useMutation, useQueryClient } from 'react-query'
import {
  SupportAgentOutlined,
  EmailOutlined,
  LocationOnOutlined,
  ChatOutlined,
  SendOutlined,
  PersonOutlined,
  DescriptionOutlined,
  ShieldOutlined,
  AccessTimeOutlined,
  CheckCircleOutlined,
  FiberManualRecordOutlined,
  PhoneOutlined,
} from '@mui/icons-material'
import { CircularProgress } from '@mui/material'
import usePost from '../../hooks/usePost'
import useAuth from '../../hooks/useAuth'
import baseURL from '../../shared/baseURL'
import {
  PageShell,
  PageHeader,
  inputCls,
  labelCls,
  primaryBtnCls,
} from './shared/ClientPageUI'

const CONTACT_CARDS = [
  {
    icon: <ChatOutlined style={{ fontSize: 20 }} />,
    title: 'Live Chat Support',
    value: 'Available 24/7',
    sub: 'Instant response from QFS specialists',
  },
  {
    icon: <EmailOutlined style={{ fontSize: 20 }} />,
    title: 'Email Support',
    value: 'support@qfsweb3assetsbackup.com',
    sub: 'Response within 1–2 hours',
  },
  {
    icon: <ShieldOutlined style={{ fontSize: 20 }} />,
    title: 'Security Hotline',
    value: 'Priority for breaches',
    sub: 'Immediate escalation protocol',
  },
  {
    icon: <LocationOnOutlined style={{ fontSize: 20 }} />,
    title: 'Operations Center',
    value: 'QFS Global HQ',
    sub: 'Quantum Financial District, Level 15',
  },
]

const FAQ = [
  { q: 'How long does asset recovery take?', a: 'Recovery timelines vary by case complexity. Simple cases resolve in 3–7 days; complex blockchain tracing may take 14–21 days.' },
  { q: 'Is my data encrypted?', a: 'All communications and personal data are protected with 256-bit quantum encryption. We operate on a zero-knowledge architecture.' },
  { q: 'What payment methods are accepted?', a: 'We accept BTC, ETH, USDT, TRB, and major credit cards for all service fees.' },
  { q: 'How do I track my support ticket?', a: 'After submitting, you will receive a ticket ID. Check your My Reports section or email for status updates.' },
]

export default function ClientSupportPage() {
  const post = usePost()
  const { auth } = useAuth()
  const queryClient = useQueryClient()
  const [isLoading, setIsLoading] = useState(false)
  const [openFaq, setOpenFaq] = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: `${auth?.user?.firstname || ''} ${auth?.user?.lastname || ''}`.trim(),
      email: auth?.user?.email || '',
      phone: auth?.user?.phone || '',
    }
  })

  const sendMessage = async (data) => {
    setIsLoading(true)
    const formData = new FormData()
    for (const key in data) formData.append(key, data[key])
    try {
      await post(`${baseURL}messagereq`, formData)
      toast.success('Message sent! Our team will respond within 1–2 hours.')
      reset({ name: data.name, email: data.email, phone: data.phone, message: '' })
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to send message')
    } finally {
      setIsLoading(false)
    }
  }

  const { mutate } = useMutation(sendMessage, {
    onSuccess: () => queryClient.invalidateQueries('support'),
  })

  return (
    <PageShell maxWidth="max-w-5xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<SupportAgentOutlined style={{ fontSize: 22 }} />}
        title="QFS Support Center"
        subtitle="24/7 quantum-secured assistance"
        action={
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/8 border border-emerald-500/20">
            <FiberManualRecordOutlined style={{ fontSize: 10, color: '#10b981' }} className="animate-pulse" />
            <span className="text-xs font-bold text-emerald-400">All Systems Operational</span>
          </div>
        }
      />

      {/* Contact cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {CONTACT_CARDS.map((c, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-4 rounded-2xl bg-white/3 border border-white/8 hover:border-emerald-500/25 transition-all duration-200"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
              {c.icon}
            </div>
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">{c.title}</p>
            <p className="text-sm font-bold text-white break-words mb-0.5">{c.value}</p>
            <p className="text-[11px] text-white/35">{c.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Main grid: form + FAQ */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white/3 border border-white/8 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <SendOutlined style={{ fontSize: 16, color: '#10b981' }} />
              <h2 className="text-base font-black text-white">Send a Message</h2>
            </div>

            <form onSubmit={handleSubmit(data => mutate(data))} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Full Name</label>
                  <div className="relative">
                    <PersonOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input {...register('name', { required: 'Name is required' })} className={`${inputCls} pl-9`} placeholder="John Doe" />
                  </div>
                  {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className={labelCls}>Email Address</label>
                  <div className="relative">
                    <EmailOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input type="email" {...register('email', { required: 'Email is required' })} className={`${inputCls} pl-9`} placeholder="you@example.com" />
                  </div>
                  {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
                </div>
              </div>

              <div>
                <label className={labelCls}>Phone Number</label>
                <div className="relative">
                  <PhoneOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input {...register('phone', { required: 'Phone is required' })} className={`${inputCls} pl-9`} placeholder="+1 000 000 0000" />
                </div>
                {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone.message}</p>}
              </div>

              <div>
                <label className={labelCls}>Message</label>
                <div className="relative">
                  <DescriptionOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-3.5 pointer-events-none" />
                  <textarea
                    rows={5}
                    {...register('message', { required: 'Message is required' })}
                    className={`${inputCls} pl-9 resize-none`}
                    placeholder="Describe your issue or question in detail..."
                  />
                </div>
                {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message.message}</p>}
              </div>

              <button type="submit" disabled={isLoading} className={primaryBtnCls}>
                {isLoading
                  ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Sending…</>
                  : <><SendOutlined style={{ fontSize: 16 }} /> Send Message</>
                }
              </button>
            </form>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: <AccessTimeOutlined style={{ fontSize: 15 }} />,   label: 'Response Time',   value: '< 1 hour' },
              { icon: <CheckCircleOutlined style={{ fontSize: 15 }} />,  label: 'Resolution Rate', value: '98.4%' },
              { icon: <SupportAgentOutlined style={{ fontSize: 15 }} />, label: 'Availability',    value: '24 / 7' },
            ].map((s, i) => (
              <div key={i} className="p-3.5 rounded-2xl bg-white/3 border border-white/8 text-center">
                <div className="flex justify-center mb-1.5 text-emerald-400">{s.icon}</div>
                <p className="text-[10px] text-white/35 mb-0.5">{s.label}</p>
                <p className="text-sm font-black text-white">{s.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-base font-black text-white mb-3 flex items-center gap-2">
            <ChatOutlined style={{ fontSize: 16, color: '#10b981' }} />
            Frequently Asked Questions
          </h2>

          {FAQ.map((item, i) => (
            <div key={i} className="rounded-2xl bg-white/3 border border-white/8 overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-white/5 transition-all duration-200"
              >
                <span className="text-sm font-semibold text-white/85 pr-4">{item.q}</span>
                <span className={`text-emerald-400 flex-shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-45' : ''}`}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </span>
              </button>
              {openFaq === i && (
                <div className="px-4 pb-4">
                  <p className="text-xs text-white/50 leading-relaxed border-t border-white/8 pt-3">{item.a}</p>
                </div>
              )}
            </div>
          ))}

          <div className="p-4 rounded-2xl bg-red-500/8 border border-red-500/20 mt-4">
            <div className="flex items-start gap-2.5">
              <ShieldOutlined style={{ fontSize: 16, color: '#f87171', flexShrink: 0, marginTop: 1 }} />
              <div>
                <p className="text-xs font-bold text-red-400 mb-1">Security Emergency?</p>
                <p className="text-[11px] text-white/55 leading-relaxed">
                  If you suspect unauthorized access to your account, immediately use the QFS Agency scam report form or contact our security hotline. Do not share your seed phrase with anyone.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  )
}
