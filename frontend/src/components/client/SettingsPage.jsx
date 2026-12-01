import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast, ToastContainer } from 'react-toastify'
import {
  PersonOutlined, LockOutlined, VerifiedUserOutlined, NotificationsOutlined,
  StorefrontOutlined, CardGiftcardOutlined, AccountBalanceWalletOutlined,
  SupportAgentOutlined, ExitToAppOutlined, ChevronRightOutlined,
  ShieldOutlined, HistoryOutlined, TrendingUpOutlined, SavingsOutlined,
  BoltOutlined, ReplayOutlined, LinkOutlined, AccountBalanceOutlined,
  LocalHospitalOutlined, EmojiEventsOutlined, CreditCardOutlined,
} from '@mui/icons-material'
import useAuth from '../../hooks/useAuth'
import Logout from '../auth/Logout'

const Section = ({ title, children }) => (
  <div className="mb-4">
    <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest px-1 mb-2">{title}</p>
    <div className="bg-white/3 border border-white/8 rounded-2xl overflow-hidden divide-y divide-white/5">
      {children}
    </div>
  </div>
)

const Row = ({ icon, label, sublabel, to, onClick, danger, badge }) => {
  const inner = (
    <div className={`flex items-center gap-3 px-4 py-3.5 transition-all duration-200 ${danger ? 'hover:bg-red-500/8' : 'hover:bg-white/5'} active:scale-[0.99]`}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${danger ? 'bg-red-500/10' : 'bg-white/5'}`}>
        <span className={danger ? 'text-red-400' : 'text-white/50'}>{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${danger ? 'text-red-400' : 'text-white'}`}>{label}</p>
        {sublabel && <p className="text-xs text-white/30 mt-0.5">{sublabel}</p>}
      </div>
      {badge && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00f5ff]/15 text-[#00f5ff] border border-[#00f5ff]/20">{badge}</span>}
      <ChevronRightOutlined style={{ fontSize: 16, color: danger ? 'rgba(248,113,113,0.4)' : 'rgba(255,255,255,0.2)' }} />
    </div>
  )

  if (to) return <Link to={to}>{inner}</Link>
  return <button onClick={onClick} className="w-full text-left">{inner}</button>
}

export default function SettingsPage() {
  const { auth } = useAuth()
  const navigate = useNavigate()
  const [logoutOpen, setLogoutOpen] = useState(false)
  const user = auth?.user

  const initials = user?.firstname?.slice(0, 1).toUpperCase() || '?'

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white pb-28">
      <ToastContainer theme="dark" />

      {/* Profile hero */}
      <div className="px-5 pt-6 pb-4">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 p-4 rounded-2xl bg-white/3 border border-white/8">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#00f5ff]/30 bg-gradient-to-br from-[#7c3aed] to-[#00f5ff] flex items-center justify-center flex-shrink-0">
            {user?.profile
              ? <img src={user.profile} alt="avatar" className="w-full h-full object-cover" />
              : <span className="text-2xl font-black text-white">{initials}</span>
            }
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-black text-white text-lg truncate">{user?.firstname} {user?.lastname}</p>
            <p className="text-xs text-white/35 truncate">{user?.email}</p>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] font-bold text-emerald-400">Active</span>
              {user?.kycLevel > 0 && (
                <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-400/10 border border-purple-400/20 text-purple-400">
                  KYC {user.kycLevel}
                </span>
              )}
            </div>
          </div>
          <Link to={`/user/profile/${user?._id}`}
            className="flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold bg-[#00f5ff]/10 border border-[#00f5ff]/25 text-[#00f5ff] hover:bg-[#00f5ff]/20 transition-all">
            Edit
          </Link>
        </motion.div>
      </div>

      <div className="px-5 space-y-1">

        <Section title="Account">
          <Row icon={<PersonOutlined style={{ fontSize: 18 }} />} label="Profile" sublabel="Edit personal info & avatar" to={`/user/profile/${user?._id}`} />
          <Row icon={<LockOutlined style={{ fontSize: 18 }} />} label="Change Password" to="/user/change-password" />
          <Row icon={<VerifiedUserOutlined style={{ fontSize: 18 }} />} label="KYC Verification" sublabel="Identity & compliance" to="/user/kyc" badge={user?.kycLevel > 0 ? `Level ${user.kycLevel}` : 'Pending'} />
          <Row icon={<NotificationsOutlined style={{ fontSize: 18 }} />} label="Notifications" to="/user/notifications" />
        </Section>

        <Section title="Finance">
          <Row icon={<AccountBalanceWalletOutlined style={{ fontSize: 18 }} />} label="Assets & Accounts" sublabel="Equity chart, Funding, HODL & Invested" to="/user/assets" />
          <Row icon={<TrendingUpOutlined style={{ fontSize: 18 }} />} label="Investments" to="/user/investments" />
          <Row icon={<SavingsOutlined style={{ fontSize: 18 }} />} label="401k / IRA" to="/user/401k" />
          <Row icon={<HistoryOutlined style={{ fontSize: 18 }} />} label="Transaction History" to="/user/transactions" />
          <Row icon={<AccountBalanceWalletOutlined style={{ fontSize: 18 }} />} label="My Wallets" to="/user/my-wallets" />
          <Row icon={<LinkOutlined style={{ fontSize: 18 }} />} label="Wallet Link" to="/user/wallet-link" />
          <Row icon={<EmojiEventsOutlined style={{ fontSize: 18 }} />} label="HODL Vault" to="/user/vault" />
        </Section>

        <Section title="Services">
          <Row icon={<StorefrontOutlined style={{ fontSize: 18 }} />} label="Store" to="/user/store" />
          <Row icon={<CreditCardOutlined style={{ fontSize: 18 }} />} label="Card Request" to="/user/card" />
          <Row icon={<CardGiftcardOutlined style={{ fontSize: 18 }} />} label="Gift Cards" to="/user/gift-card" />
          <Row icon={<ReplayOutlined style={{ fontSize: 18 }} />} label="Refund" to="/user/refund" />
          <Row icon={<BoltOutlined style={{ fontSize: 18 }} />} label="TRB Orders" to="/user/trb" />
          <Row icon={<LocalHospitalOutlined style={{ fontSize: 18 }} />} label="MedBed Booking" to="/user/medbed" />
          <Row icon={<AccountBalanceOutlined style={{ fontSize: 18 }} />} label="QFS Agency" to="/user/qfs-agency" />
          <Row icon={<LinkOutlined style={{ fontSize: 18 }} />} label="Multi-Link" to="/user/multilink" />
        </Section>

        <Section title="Support">
          <Row icon={<SupportAgentOutlined style={{ fontSize: 18 }} />} label="Help & Support" to="/user/support" />
          <Row icon={<ShieldOutlined style={{ fontSize: 18 }} />} label="Security Info" sublabel="AES-256 · QFS Protected · TLS 1.3" onClick={() => toast.info('Your connection is secured by QFS quantum encryption.')} />
        </Section>

        <Section title="Session">
          <Row icon={<ExitToAppOutlined style={{ fontSize: 18 }} />} label="Sign Out" danger onClick={() => setLogoutOpen(true)} />
        </Section>

        <p className="text-center text-[10px] text-white/15 py-4">QFS Web3 Assets Backup · Quantum Era</p>
      </div>

      <Logout open={logoutOpen} handleClose={() => setLogoutOpen(false)} />
    </div>
  )
}
