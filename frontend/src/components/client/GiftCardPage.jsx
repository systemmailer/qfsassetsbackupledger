import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { toast, ToastContainer } from 'react-toastify'
import {
  CardGiftcardOutlined,
  CloudUploadOutlined,
  HistoryOutlined,
  AccessTimeOutlined,
  AttachMoneyOutlined,
  CloseOutlined,
} from '@mui/icons-material'
import { CircularProgress } from '@mui/material'
import useAxiosPrivate from '../../hooks/useAxiosPrivate'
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

const CARD_TYPES = ['amazon', 'apple', 'google', 'steam', 'visa', 'mastercard', 'other']

export default function GiftCardPage() {
  const axiosPrivate = useAxiosPrivate()
  const [tab, setTab] = useState('submit')
  const [giftCards, setGiftCards] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [cardType, setCardType] = useState('amazon')
  const fileRef = useRef(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const fetchCards = async () => {
    setFetching(true)
    try {
      const res = await axiosPrivate.get(`${baseURL}giftcard/mine`)
      setGiftCards(res.data?.giftCards || [])
    } catch { /* silent */ }
    finally { setFetching(false) }
  }

  useEffect(() => { if (tab === 'history') fetchCards() }, [tab])

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const onSubmit = async (data) => {
    if (!imageFile) { toast.error('Please upload a card image'); return }
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('cardType', cardType)
      formData.append('cardNumber', data.cardNumber)
      formData.append('amount', data.amount)
      formData.append('image', imageFile)
      await axiosPrivate.post(`${baseURL}giftcard`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      toast.success('Gift card submitted successfully!')
      reset()
      setImageFile(null)
      setImagePreview(null)
      setCardType('amazon')
      setTab('history')
      fetchCards()
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Submission failed')
    } finally { setLoading(false) }
  }

  return (
    <PageShell maxWidth="max-w-4xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<CardGiftcardOutlined style={{ fontSize: 22 }} />}
        title="Gift Card Redemption"
        subtitle="Submit gift cards for instant valuation and redemption"
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'submit',  label: 'Submit Card',    icon: <CardGiftcardOutlined style={{ fontSize: 15 }} /> },
          { key: 'history', label: 'My Submissions', icon: <HistoryOutlined style={{ fontSize: 15 }} /> },
        ]}
      />

      <AnimatePresence mode="wait">
        {tab === 'submit' ? (
          <motion.div
            key="submit"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-2xl"
          >
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5 border bg-white/3 border-white/8 rounded-2xl">
              <div>
                <label className={labelCls}>Card Type</label>
                <div className="flex flex-wrap gap-2">
                  {CARD_TYPES.map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCardType(t)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all duration-200 border ${
                        cardType === t
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400'
                          : 'bg-white/3 border-white/10 text-white/50 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelCls}>Card Number / Code</label>
                  <input {...register('cardNumber', { required: 'Card number is required' })} className={inputCls} placeholder="XXXX-XXXX-XXXX-XXXX" />
                  {errors.cardNumber && <p className="mt-1 text-xs text-red-400">{errors.cardNumber.message}</p>}
                </div>
                <div>
                  <label className={labelCls}>Card Value (USD)</label>
                  <div className="relative">
                    <AttachMoneyOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input type="number" {...register('amount', { required: 'Amount is required', min: { value: 1, message: 'Must be > 0' } })} className={`${inputCls} pl-9`} placeholder="50" />
                  </div>
                  {errors.amount && <p className="mt-1 text-xs text-red-400">{errors.amount.message}</p>}
                </div>
              </div>

              <div>
                <label className={labelCls}>Card Image / Screenshot</label>
                <div
                  onClick={() => fileRef.current?.click()}
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]) }}
                  className="relative rounded-xl border-2 border-dashed border-white/15 bg-white/3 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all duration-200 cursor-pointer min-h-[140px] flex flex-col items-center justify-center gap-2 p-4"
                >
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files[0])} />
                  {imagePreview ? (
                    <div className="relative w-full">
                      <img src={imagePreview} alt="preview" className="object-contain mx-auto rounded-lg max-h-40" />
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); setImageFile(null); setImagePreview(null) }}
                        className="absolute flex items-center justify-center w-6 h-6 rounded-full top-1 right-1 bg-red-500/90 text-white"
                      >
                        <CloseOutlined style={{ fontSize: 12 }} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <CloudUploadOutlined style={{ fontSize: 32, color: '#10b981' }} />
                      <p className="text-xs text-white/55">Drop image here or click to browse</p>
                      <p className="text-[10px] text-white/25">PNG, JPG, WEBP</p>
                    </>
                  )}
                </div>
              </div>

              <button type="submit" disabled={loading} className={primaryBtnCls}>
                {loading
                  ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Submitting…</>
                  : 'Submit Gift Card'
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
            ) : giftCards.length === 0 ? (
              <EmptyState
                icon={<CardGiftcardOutlined style={{ fontSize: 28 }} />}
                title="No gift cards submitted yet"
                subtitle="Submitted gift cards and their redemption statuses will appear here."
              />
            ) : (
              <div className="space-y-3">
                {giftCards.map((g, i) => (
                  <motion.div
                    key={g._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-center gap-4 p-4 border bg-white/3 border-white/8 rounded-2xl hover:border-white/15 transition-colors"
                  >
                    {g.image && <img src={g.image} alt="card" className="flex-shrink-0 object-cover w-16 h-10 border rounded-lg border-white/10" />}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-white capitalize">{g.cardType}</p>
                        <span className="text-xs font-bold text-emerald-400">${g.amount}</span>
                      </div>
                      <p className="text-xs text-white/40 font-mono mt-0.5 truncate">{g.cardNumber}</p>
                      <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-white/30">
                        <AccessTimeOutlined style={{ fontSize: 11 }} />
                        {new Date(g.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                    <StatusBadge status={g.status} />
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
