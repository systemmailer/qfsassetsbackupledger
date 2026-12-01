import { useState } from 'react'
import useAuth from '../../../hooks/useAuth'
import useAxiosPrivate from '../../../hooks/useAxiosPrivate'
import { Link } from 'react-router-dom'
import baseURL from '../../../shared/baseURL'
import { CircularProgress } from '@mui/material'
import { useQuery } from 'react-query'
import { toast, ToastContainer } from 'react-toastify'
import { motion } from 'framer-motion'
import {
  PersonOutlined, EmailOutlined, PhoneOutlined, PublicOutlined,
  HomeOutlined, ContentCopyOutlined, CheckOutlined, PhotoCameraOutlined,
  VerifiedUserOutlined, EditOutlined, LockOutlined, CardGiftcardOutlined,
  AccountBalanceWalletOutlined, TrendingUpOutlined, SavingsOutlined,
  EmojiEventsOutlined, ShowChartOutlined,
} from '@mui/icons-material'
import UpdateProfile from './UpdateProfile'
import UploadProfile from '../../utils/Uploadprofile'

const fmt = (v) => (v || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' })

const FRONTEND_URL = window.location.origin

const Profile = () => {
  const { auth } = useAuth()
  const axiosPrivate = useAxiosPrivate()
  const [client, setClient] = useState(null)
  const [openUpdate, setOpenUpdate] = useState(false)
  const [openUpload, setOpenUpload] = useState(false)
  const [copied, setCopied] = useState(false)

  const id = auth?.user?._id

  const { isError, isLoading, isSuccess } = useQuery(
    ['client', id],
    async () => {
      const result = await axiosPrivate.get(`${baseURL}user/me`)
      setClient(result.data)
      return result.data
    },
    { keepPreviousData: true, staleTime: 10000, refetchOnMount: 'always', enabled: !!id }
  )

  const referralLink = client?.referralCode
    ? `${FRONTEND_URL}/register/${client.referralCode}`
    : null

  const copyReferral = () => {
    if (!referralLink) return
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    toast.success('Referral link copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  const BALANCES = client ? [
    { label: 'Main Balance',    value: client.balance,           icon: <AccountBalanceWalletOutlined style={{ fontSize: 18 }} />, color: '#10b981' },
    { label: 'Trading',         value: client.tradingBalance,    icon: <ShowChartOutlined style={{ fontSize: 18 }} />,            color: '#a855f7' },
    { label: 'Investment',      value: client.investmentBalance, icon: <TrendingUpOutlined style={{ fontSize: 18 }} />,           color: '#3b82f6' },
    { label: 'Bonus',           value: client.bonus,             icon: <EmojiEventsOutlined style={{ fontSize: 18 }} />,          color: '#f59e0b' },
    { label: 'Profit',          value: client.profitBalance,     icon: <SavingsOutlined style={{ fontSize: 18 }} />,              color: '#34d399' },
  ] : []

  const INFO = client ? [
    { label: 'Username',  value: client.username,  icon: <PersonOutlined style={{ fontSize: 15 }} /> },
    { label: 'Email',     value: client.email,     icon: <EmailOutlined style={{ fontSize: 15 }} /> },
    { label: 'Phone',     value: client.phone,     icon: <PhoneOutlined style={{ fontSize: 15 }} /> },
    { label: 'Country',   value: client.country,   icon: <PublicOutlined style={{ fontSize: 15 }} /> },
    { label: 'Address',   value: client.address,   icon: <HomeOutlined style={{ fontSize: 15 }} />, full: true },
  ] : []

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-6 md:p-8">
      <ToastContainer theme="dark" />

      {/* Top bar */}
      <div className="flex items-center justify-between mb-8">
        <Link to="/user" className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Dashboard
        </Link>
        <Link to="/user/change-password"
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border border-white/10 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all">
          <LockOutlined style={{ fontSize: 14 }} /> Change Password
        </Link>
      </div>

      {isLoading && <div className="flex justify-center py-24"><CircularProgress style={{ color: '#10b981' }} /></div>}
      {isError && <p className="text-center py-16 text-red-400 text-sm">Error fetching profile</p>}

      {isSuccess && client && (
        <div className="max-w-3xl mx-auto space-y-6">

          {/* Profile hero */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="bg-white/3 border border-white/8 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">

              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center">
                  {client.profile
                    ? <img src={client.profile} alt="profile" className="w-full h-full object-cover" />
                    : <span className="text-3xl font-black text-emerald-400">{client.firstname?.slice(0, 1)}</span>
                  }
                </div>
                <button onClick={() => setOpenUpload(true)}
                  className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-[#0a0a0f] border border-emerald-500/30 flex items-center justify-center text-emerald-400 hover:bg-emerald-500/10 transition-all">
                  <PhotoCameraOutlined style={{ fontSize: 15 }} />
                </button>
              </div>

              {/* Name + badges */}
              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-2xl font-black text-white">
                  {client.firstname} {client.lastname}
                </h1>
                <p className="text-sm text-white/40 mt-0.5">{client.email}</p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                    client.isActive
                      ? 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400'
                      : 'bg-red-400/10 border-red-400/20 text-red-400'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${client.isActive ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    {client.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                    client.isVerified
                      ? 'bg-blue-400/10 border-blue-400/20 text-blue-400'
                      : 'bg-amber-400/10 border-amber-400/20 text-amber-400'
                  }`}>
                    <VerifiedUserOutlined style={{ fontSize: 11 }} />
                    {client.isVerified ? 'Verified' : 'Unverified'}
                  </span>
                  {client.kycLevel > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-purple-400/10 border-purple-400/20 text-purple-400">
                      KYC Level {client.kycLevel}
                    </span>
                  )}
                </div>
              </div>

              {/* Edit button */}
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={() => setOpenUpdate(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/20 transition-all">
                <EditOutlined style={{ fontSize: 15 }} /> Edit Profile
              </motion.button>
            </div>
          </motion.div>

          {/* Balances */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
            <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-3">Account Balances</p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {BALANCES.map((b, i) => (
                <div key={i} className="p-4 rounded-xl border border-white/8 bg-white/3 text-center">
                  <div className="flex items-center justify-center mb-2" style={{ color: b.color }}>
                    {b.icon}
                  </div>
                  <p className="text-xs font-black font-mono" style={{ color: b.color }}>{fmt(b.value)}</p>
                  <p className="text-[10px] text-white/30 mt-0.5">{b.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Referral link */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white/3 border border-white/8 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <CardGiftcardOutlined style={{ fontSize: 16, color: '#10b981' }} />
              <p className="text-sm font-black text-white">Referral Program</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 text-center">
                <p className="text-xs text-white/40 mb-1">Your Referral Code</p>
                <p className="text-lg font-black font-mono text-emerald-400">{client.referralCode || '—'}</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 text-center">
                <p className="text-xs text-white/40 mb-1">Total Referral Bonus</p>
                <p className="text-lg font-black text-emerald-400">{fmt(client.bonus)}</p>
              </div>
            </div>

            {referralLink && (
              <div className="rounded-xl bg-white/3 border border-white/8 p-3">
                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2">Your Referral Link</p>
                <div className="flex items-center gap-2">
                  <p className="flex-1 text-xs font-mono text-white/60 truncate">{referralLink}</p>
                  <button onClick={copyReferral}
                    className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 border ${
                      copied
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                        : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/20'
                    }`}>
                    {copied ? <><CheckOutlined style={{ fontSize: 12 }} />Copied!</> : <><ContentCopyOutlined style={{ fontSize: 12 }} />Copy</>}
                  </button>
                </div>
                <p className="text-[10px] text-white/25 mt-2">
                  Share this link — when someone signs up through it, you earn a $50 bonus automatically.
                </p>
              </div>
            )}
          </motion.div>

          {/* Profile info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white/3 border border-white/8 rounded-2xl p-5">
            <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-4">Personal Information</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {INFO.map((item, i) => (
                <div key={i} className={`p-4 rounded-xl bg-white/3 border border-white/6 ${item.full ? 'sm:col-span-2' : ''}`}>
                  <div className="flex items-center gap-2 mb-1.5 text-white/35">
                    {item.icon}
                    <p className="text-[10px] font-bold uppercase tracking-widest">{item.label}</p>
                  </div>
                  <p className="text-sm font-semibold text-white">{item.value || 'N/A'}</p>
                </div>
              ))}
            </div>
          </motion.div>

        </div>
      )}

      <UpdateProfile open={openUpdate} handleClose={() => setOpenUpdate(false)} client={client} />
      <UploadProfile open={openUpload} handleClose={() => setOpenUpload(false)} userId={id} />
    </div>
  )
}

export default Profile
