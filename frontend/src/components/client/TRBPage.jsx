import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { toast, ToastContainer } from 'react-toastify'
import {
  BoltOutlined,
  PersonOutlined,
  EmailOutlined,
  PhoneOutlined,
  AccountBalanceWalletOutlined,
  AttachMoneyOutlined,
  TagOutlined,
  CloudUploadOutlined,
  HistoryOutlined,
  AccessTimeOutlined,
  CloseOutlined,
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

const NETWORKS = ['ethereum', 'bsc', 'polygon', 'solana', 'other']

export default function TRBPage() {
  const { auth } = useAuth()
  const axiosPrivate = useAxiosPrivate()
  const [tab, setTab] = useState('buy')
  const [network, setNetwork] = useState('ethereum')
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [proofFile, setProofFile] = useState(null)
  const [proofPreview, setProofPreview] = useState(null)
  const fileRef = useRef(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      fullName: `${auth?.user?.firstname || ''} ${auth?.user?.lastname || ''}`.trim(),
      email: auth?.user?.email || '',
      phone: auth?.user?.phone || '',
    }
  })

  const fetchRequests = async () => {
    setFetching(true)
    try {
      const res = await axiosPrivate.get(`${baseURL}trb/mine`)
      setRequests(res.data?.requests || [])
    } catch { /* silent */ }
    finally { setFetching(false) }
  }

  useEffect(() => { if (tab === 'history') fetchRequests() }, [tab])

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setProofFile(file)
    setProofPreview(URL.createObjectURL(file))
  }

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const formData = new FormData()
      Object.entries({ ...data, network }).forEach(([k, v]) => formData.append(k, v))
      if (proofFile) formData.append('proofOfPayment', proofFile)
      await axiosPrivate.post(`${baseURL}trb`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('TRB request submitted successfully!')
      reset({ fullName: data.fullName, email: data.email, phone: data.phone })
      setProofFile(null); setProofPreview(null)
      setTab('history'); fetchRequests()
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Submission failed')
    } finally { setLoading(false) }
  }

  return (
    <PageShell maxWidth="max-w-4xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<BoltOutlined style={{ fontSize: 22 }} />}
        title="TRB Token"
        subtitle="Purchase TRB tokens via QFS platform"
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'buy',     label: 'Buy TRB',   icon: <BoltOutlined style={{ fontSize: 15 }} /> },
          { key: 'history', label: 'My Orders', icon: <HistoryOutlined style={{ fontSize: 15 }} /> },
        ]}
      />

      <AnimatePresence mode="wait">
        {tab === 'buy' ? (
          <motion.div
            key="buy"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-2xl space-y-5"
          >
            <InfoBanner icon={<BoltOutlined style={{ fontSize: 18 }} />}>
              TRB (Tellor Tribute) tokens are available for purchase through the QFS platform. Submit your order with proof of payment and our team will deliver tokens to your wallet within 24 hours.
            </InfoBanner>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white/3 border border-white/8 rounded-2xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'fullName',  label: 'Full Name',    icon: <PersonOutlined style={{ fontSize: 15 }} />,      placeholder: 'John Doe',        rules: { required: 'Required' } },
                  { name: 'email',     label: 'Email',        icon: <EmailOutlined style={{ fontSize: 15 }} />,       type: 'email',  placeholder: 'you@example.com', rules: { required: 'Required' } },
                  { name: 'phone',     label: 'Phone',        icon: <PhoneOutlined style={{ fontSize: 15 }} />,       placeholder: '+1 000 000 0000', rules: { required: 'Required' } },
                  { name: 'amountUSD', label: 'Amount (USD)', icon: <AttachMoneyOutlined style={{ fontSize: 15 }} />, type: 'number', placeholder: '100',             rules: { required: 'Required', min: { value: 10, message: 'Min $10' } } },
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
                <label className={labelCls}>Wallet Address</label>
                <div className="relative">
                  <AccountBalanceWalletOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input {...register('walletAddress', { required: 'Wallet address is required' })} className={`${inputCls} pl-9 font-mono`} placeholder="0x..." />
                </div>
                {errors.walletAddress && <p className="text-red-400 text-xs mt-1">{errors.walletAddress.message}</p>}
              </div>

              <div>
                <label className={labelCls}>Network</label>
                <div className="flex flex-wrap gap-2">
                  {NETWORKS.map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setNetwork(n)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all duration-200 border ${
                        network === n
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400'
                          : 'bg-white/3 border-white/10 text-white/50 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelCls}>Transaction Hash <span className="text-white/20 normal-case font-normal">(optional)</span></label>
                <div className="relative">
                  <TagOutlined style={{ fontSize: 15, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input {...register('txHash')} className={`${inputCls} pl-9 font-mono`} placeholder="0x..." />
                </div>
              </div>

              <div>
                <label className={labelCls}>Proof of Payment <span className="text-white/20 normal-case font-normal">(optional)</span></label>
                <div
                  onClick={() => fileRef.current?.click()}
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]) }}
                  className="relative rounded-xl border-2 border-dashed border-white/15 bg-white/3 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all duration-200 cursor-pointer min-h-[110px] flex flex-col items-center justify-center gap-2 p-4"
                >
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files[0])} />
                  {proofPreview ? (
                    <div className="relative w-full">
                      <img src={proofPreview} alt="proof" className="max-h-32 mx-auto object-contain rounded-lg" />
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); setProofFile(null); setProofPreview(null) }}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500/90 text-white flex items-center justify-center"
                      >
                        <CloseOutlined style={{ fontSize: 12 }} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <CloudUploadOutlined style={{ fontSize: 28, color: '#10b981' }} />
                      <p className="text-xs text-white/45">Upload payment screenshot</p>
                    </>
                  )}
                </div>
              </div>

              <button type="submit" disabled={loading} className={primaryBtnCls}>
                {loading
                  ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Submitting…</>
                  : 'Submit TRB Order'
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
            ) : requests.length === 0 ? (
              <EmptyState
                icon={<BoltOutlined style={{ fontSize: 28 }} />}
                title="No TRB orders yet"
                subtitle="Submitted TRB purchase orders will appear here."
              />
            ) : (
              <div className="space-y-3">
                {requests.map((r, i) => (
                  <motion.div
                    key={r._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white/3 border border-white/8 rounded-2xl p-4 flex items-start justify-between gap-4 hover:border-white/15 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white">${r.amountUSD} USD</p>
                      {r.trbAmount > 0 && <p className="text-xs font-semibold text-emerald-400 mt-0.5">{r.trbAmount} TRB</p>}
                      <p className="text-xs text-white/40 font-mono mt-0.5 truncate">{r.walletAddress}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/8 text-white/45 border border-white/10 capitalize">
                          {r.network}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] text-white/30">
                          <AccessTimeOutlined style={{ fontSize: 11 }} />
                          {new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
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
