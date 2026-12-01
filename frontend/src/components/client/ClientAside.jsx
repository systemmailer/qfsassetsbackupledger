import React, { useState, useCallback, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useContext } from 'react'
import AuthContext from '../../context/AuthProvider'
import Logout from '../auth/Logout'
import {
  DashboardOutlined,
  AccountBalanceWalletOutlined,
  HistoryOutlined,
  PersonOutlined,
  TrendingUpOutlined,
  ExitToAppOutlined,
  ShowChartOutlined,
  TimelineOutlined,
  CurrencyExchangeOutlined,
  LockOutlined,
  VerifiedUserOutlined,
  SignalCellularAltOutlined,
  SavingsOutlined,
  AddCardOutlined,
  CallMadeOutlined,
  ShieldOutlined,
  CloseOutlined,
  CreditCardOutlined,
  MedicalServicesOutlined,
  CardGiftcardOutlined,
  ReceiptLongOutlined,
  TokenOutlined,
  LinkOutlined,
  SupportAgentOutlined,
  StorefrontOutlined,
  AccountBalanceOutlined,
} from '@mui/icons-material'

const NAV = [
  {
    section: 'Overview',
    items: [
      { path: '/user', icon: DashboardOutlined, label: 'Dashboard', exact: true },
    ],
  },
  {
    section: 'Portfolio',
    items: [
      { path: '/user/balance', icon: AccountBalanceWalletOutlined, label: 'Portfolio Balance' },
      { path: '/user/exchange', icon: CurrencyExchangeOutlined, label: 'Crypto Portfolio' },
      { path: '/user/transactions', icon: HistoryOutlined, label: 'Activity History' },
      { path: '/user/vault', icon: SavingsOutlined, label: 'HODL Vault' },
    ],
  },
  {
    section: 'Trading',
    items: [
      { path: '/user/gold-trading', icon: ShowChartOutlined, label: 'Trading Terminal' },
      { path: '/user/signals', icon: SignalCellularAltOutlined, label: 'Signal Trading' },
      { path: '/user/trade-activities', icon: TimelineOutlined, label: 'Trade Activities' },
      { path: '/user/investmentplan', icon: TrendingUpOutlined, label: 'Trading Plans' },
    ],
  },
  {
    section: 'Funds',
    items: [
      { path: '/user/deposit', icon: AddCardOutlined, label: 'Add Funds' },
      { path: '/user/withdrawalmethod', icon: CallMadeOutlined, label: 'Withdraw' },
    ],
  },
  {
    section: 'Services',
    items: [
      { path: '/user/card',           icon: CreditCardOutlined,         label: 'QFS Card' },
      { path: '/user/medbed',         icon: MedicalServicesOutlined,    label: 'MedBed' },
      { path: '/user/qfs-agency',     icon: AccountBalanceOutlined,     label: 'QFS Agency' },
      { path: '/user/401k',           icon: SavingsOutlined,            label: '401k / IRA' },
      { path: '/user/gift-card',      icon: CardGiftcardOutlined,       label: 'Gift Card' },
      { path: '/user/refund',         icon: ReceiptLongOutlined,        label: 'Refund' },
      { path: '/user/trb',            icon: TokenOutlined,              label: 'TRB Token' },
      { path: '/user/multilink',      icon: LinkOutlined,               label: 'MultiLink' },
      { path: '/user/wallet-link',    icon: AccountBalanceWalletOutlined, label: 'Wallet Link' },
      { path: '/user/support',        icon: SupportAgentOutlined,       label: 'Support' },
      { path: '/user/store',          icon: StorefrontOutlined,         label: 'Store' },
    ],
  },
  {
    section: 'Account',
    items: [
      { path: '/user/kyc', icon: VerifiedUserOutlined, label: 'KYC Verification' },
      { path: '/user/change-password', icon: LockOutlined, label: 'Change Password' },
      { path: `/user/profile`, icon: PersonOutlined, label: 'Profile', dynamic: true },
    ],
  },
]

const ClientAside = ({ aside, setAside }) => {
  const location = useLocation()
  const { auth } = useContext(AuthContext)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const sidebarRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target) && aside) {
        setAside(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [aside, setAside])

  const isActive = (path, exact = false, dynamic = false) => {
    if (dynamic) return location.pathname.startsWith('/user/profile')
    if (exact) return location.pathname === path
    return location.pathname === path
  }

  return (
    <>
      {/* Backdrop */}
      {aside && (
        <div
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm md:hidden"
          onClick={() => setAside(false)}
        />
      )}

      <aside
        ref={sidebarRef}
        className={`fixed top-0 left-0 z-40 w-64 h-screen pt-14 transition-transform duration-300 bg-[#0d0d18] border-r border-white/8 md:translate-x-0 ${aside ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Top glow */}
        <div className="absolute top-14 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />

        {/* Mobile close */}
        <button
          onClick={() => setAside(false)}
          className="absolute top-3 right-3 md:hidden w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors"
        >
          <CloseOutlined style={{ fontSize: 14 }} />
        </button>

        <div className="h-full overflow-y-auto px-3 py-4 scrollbar-hide">
          {/* User card */}
          <div className="mb-5 p-3 rounded-xl bg-white/3 border border-white/8">
            <div className="flex items-center gap-3">
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-700 to-emerald-400 flex items-center justify-center text-sm font-black text-white overflow-hidden">
                  {auth?.user?.profile
                    ? <img src={auth.user.profile} alt="avatar" className="w-full h-full object-cover" />
                    : auth?.user?.firstname?.slice(0, 2).toUpperCase()
                  }
                </div>
                <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-[#0d0d18] ${auth?.user?.isActive ? 'bg-emerald-400' : 'bg-red-500'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{auth?.user?.firstname} {auth?.user?.lastname}</p>
                <p className="text-[10px] text-white/35 truncate">{auth?.user?.email}</p>
              </div>
            </div>
            {/* Security badge */}
            <div className="flex items-center gap-1.5 mt-3 px-2 py-1.5 rounded-lg bg-emerald-500/6 border border-emerald-500/15">
              <ShieldOutlined style={{ fontSize: 11, color: '#10b981' }} />
              <span className="text-[10px] font-bold text-emerald-400">QFS Protected</span>
              <span className="ml-auto text-[10px] text-white/25 font-mono">256-bit</span>
            </div>
          </div>

          {/* Nav sections */}
          <nav className="space-y-5">
            {NAV.map((group) => (
              <div key={group.section}>
                <p className="px-3 mb-1.5 text-[9px] font-black text-white/20 uppercase tracking-[0.15em]">
                  {group.section}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const active = isActive(item.path, item.exact, item.dynamic)
                    const resolvedPath = item.dynamic ? `/user/profile/${auth?.user?._id}` : item.path
                    return (
                      <Link
                        key={item.path}
                        to={resolvedPath}
                        onClick={() => setAside(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 group relative ${
                          active
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'text-white/45 hover:text-white hover:bg-white/5 border border-transparent'
                        }`}
                      >
                        {active && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-emerald-400" />
                        )}
                        <Icon style={{ fontSize: 16 }} className={active ? 'text-emerald-400' : 'text-white/30 group-hover:text-white/60'} />
                        {item.label}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Logout */}
          <div className="mt-6 pt-4 border-t border-white/8">
            <button
              onClick={() => setLogoutOpen(true)}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-red-400/70 hover:text-red-400 hover:bg-red-500/8 border border-transparent transition-all duration-200"
            >
              <ExitToAppOutlined style={{ fontSize: 16 }} />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <Logout open={logoutOpen} handleClose={() => setLogoutOpen(false)} />
    </>
  )
}

export default ClientAside
