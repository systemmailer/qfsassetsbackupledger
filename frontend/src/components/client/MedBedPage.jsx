import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { toast, ToastContainer } from 'react-toastify'
import {
  MedicalServicesOutlined,
  PersonOutlined,
  EmailOutlined,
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
  InfoBanner,
  StatusBadge,
  LoadingState,
  EmptyState,
  inputCls,
  labelCls,
  primaryBtnCls,
} from './shared/ClientPageUI'

export default function MedBedPage() {
  const { auth } = useAuth()
  const axiosPrivate = useAxiosPrivate()
  const [tab, setTab] = useState('book')
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: `${auth?.user?.firstname || ''} ${auth?.user?.lastname || ''}`.trim(),
      email: auth?.user?.email || '',
    }
  })

  const fetchBookings = async () => {
    setFetching(true)
    try {
      const res = await axiosPrivate.get(`${baseURL}medbed/mine`)
      setBookings(res.data?.bookings || [])
    } catch { /* silent */ }
    finally { setFetching(false) }
  }

  useEffect(() => { if (tab === 'history') fetchBookings() }, [tab])

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await axiosPrivate.post(`${baseURL}medbed`, data)
      toast.success('MedBed booking submitted successfully!')
      reset({ name: data.name, email: data.email, description: '' })
      setTab('history')
      fetchBookings()
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Submission failed')
    } finally { setLoading(false) }
  }

  return (
    <PageShell maxWidth="max-w-4xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<MedicalServicesOutlined style={{ fontSize: 22 }} />}
        title="MedBed Booking"
        subtitle="Schedule your quantum wellness session"
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'book',    label: 'Book Session', icon: <MedicalServicesOutlined style={{ fontSize: 15 }} /> },
          { key: 'history', label: 'My Bookings',  icon: <HistoryOutlined style={{ fontSize: 15 }} /> },
        ]}
      />

      <AnimatePresence mode="wait">
        {tab === 'book' ? (
          <motion.div
            key="book"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-2xl space-y-5"
          >
            <InfoBanner icon={<MedicalServicesOutlined style={{ fontSize: 18 }} />}>
              MedBed sessions use quantum resonance technology for cellular regeneration and wellness optimization. Our team will contact you within 24 hours to confirm your appointment.
            </InfoBanner>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white/3 border border-white/8 rounded-2xl p-6">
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
                <label className={labelCls}>Session Description / Health Concerns</label>
                <div className="relative">
                  <DescriptionOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-3.5 pointer-events-none" />
                  <textarea
                    rows={4}
                    {...register('description', { required: 'Description is required' })}
                    className={`${inputCls} pl-9 resize-none`}
                    placeholder="Describe your health concerns or session goals..."
                  />
                </div>
                {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
              </div>

              <button type="submit" disabled={loading} className={primaryBtnCls}>
                {loading
                  ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Submitting…</>
                  : 'Book MedBed Session'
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
            ) : bookings.length === 0 ? (
              <EmptyState
                icon={<MedicalServicesOutlined style={{ fontSize: 28 }} />}
                title="No bookings yet"
                subtitle="Book a MedBed session to see your appointment status here."
              />
            ) : (
              <div className="space-y-3">
                {bookings.map((b, i) => (
                  <motion.div
                    key={b._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white/3 border border-white/8 rounded-2xl p-4 flex items-start justify-between gap-4 hover:border-white/15 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate">{b.name}</p>
                      <p className="text-xs text-white/45 mt-0.5 line-clamp-2">{b.description}</p>
                      <div className="flex items-center gap-1.5 mt-2 text-[10px] text-white/30">
                        <AccessTimeOutlined style={{ fontSize: 11 }} />
                        {new Date(b.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                    <StatusBadge status={b.status} />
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
