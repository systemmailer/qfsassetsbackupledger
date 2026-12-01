import React, { useCallback, useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useContext } from 'react'
import AuthContext from '../../context/AuthProvider'
import { useLocation } from 'react-router-dom'
import baseURL from '../../shared/baseURL'
import { useQuery } from 'react-query'
import useFetch from '../../hooks/useFetch'
import {
  ShieldOutlined,
  NotificationsOutlined,
  PersonOutlined,
  SettingsOutlined,
  ExitToAppOutlined,
  KeyboardArrowDownOutlined,
  FiberManualRecordOutlined,
  LockOutlined,
  SecurityOutlined,
} from '@mui/icons-material'
import Logout from '../auth/Logout'

const ClientHeader = () => {
  const { auth } = useContext(AuthContext)
  const location = useLocation()
  const fetch = useFetch()
  const navigate = useNavigate()
  const [dropOpen, setDropOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const dropRef = useRef(null)
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true

  const url = `${baseURL}inappmessage/receiver`
  const id = auth?.user?._id

  const getMessages = useCallback(async () => {
    try {
      const result = await fetch(`${url}/${id}`, auth.accessToken)
      return result.data
    } catch { return { result: [] } }
  }, [url, id, auth.accessToken, fetch])

  const { data } = useQuery(['inappmessages', id], getMessages, {
    enabled: !!id,
    keepPreviousData: true,
    staleTime: 10000,
    refetchOnMount: 'always',
  })

  const unread = data?.result?.filter(m => !m.read).length || 0

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const initials = auth?.user?.firstname?.slice(0, 2).toUpperCase() || 'U'
  const username = auth?.user?.username || auth?.user?.firstname?.toLowerCase() || 'user'

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50 bg-[#0d0d18]/95 backdrop-blur-xl border-b border-white/8"
        style={standalone ? {
          paddingTop: 'env(safe-area-inset-top)',
        } : undefined}
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
        <div className="flex items-center justify-between h-14 px-4 md:px-6">
          {/* Left */}
          <div className="flex items-center gap-4">
            <Link to="/user" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#e6f3f4] to-[#8b8b8d] flex items-center justify-center text-xs font-black text-[#0a0a0f]">
                <img src="/qfslogo.png" alt="" className='size-full' />
              </div>
              <span className="hidden sm:block text-xs font-black text-white tracking-wider">QFS <span className="text-emerald-400">Ledger</span></span>
            </Link>

            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/4 border border-white/8">
              <FiberManualRecordOutlined style={{ fontSize: 8, color: '#22c55e' }} className="animate-pulse" />
              <div>
                <p className="text-[9px] font-bold text-white/35 uppercase tracking-widest leading-none">Connected Account</p>
                <p className="text-xs font-bold text-white leading-tight">{username}</p>
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/8 border border-emerald-500/20">
              <ShieldOutlined style={{ fontSize: 14, color: '#10b981' }} />
              <span className="text-[10px] font-bold text-emerald-400">QFS Secured</span>
            </div>

            <Link
              to="/user/notifications"
              className="relative w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:border-emerald-500/30 transition-all duration-200"
            >
              <NotificationsOutlined style={{ fontSize: 16 }} />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[9px] font-black text-white flex items-center justify-center ring-2 ring-[#0a0a0f]">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </Link>

            {/* Avatar dropdown */}
            <div className="relative" ref={dropRef}>
              <button
                onClick={() => setDropOpen(p => !p)}
                className="flex items-center gap-2 px-2 py-1 rounded-lg bg-white/5 border border-white/10 hover:border-emerald-500/30 transition-all duration-200"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-700 to-emerald-400 flex items-center justify-center text-xs font-black text-white overflow-hidden">
                  {auth?.user?.profile
                    ? <img src={auth.user.profile} alt="avatar" className="w-full h-full object-cover" />
                    : initials
                  }
                </div>
                <span className="hidden sm:block text-xs font-semibold text-white/80 max-w-[80px] truncate">
                  {auth?.user?.firstname}
                </span>
                <KeyboardArrowDownOutlined style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)' }} className={`transition-transform duration-200 ${dropOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-xl bg-[#0d0d18] border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.8)] overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-white/8">
                    <p className="text-xs font-bold text-white truncate">{auth?.user?.firstname} {auth?.user?.lastname}</p>
                    <p className="text-[10px] text-white/35 truncate">{auth?.user?.email}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span className="text-[10px] text-emerald-400 font-semibold">Active</span>
                    </div>
                  </div>

                  {[
                    { icon: <PersonOutlined style={{ fontSize: 15 }} />, label: 'Profile', to: `/user/profile/${auth?.user?._id}` },
                    { icon: <LockOutlined style={{ fontSize: 15 }} />, label: 'Change Password', to: '/user/change-password' },
                    { icon: <SettingsOutlined style={{ fontSize: 15 }} />, label: 'Settings', to: '/user/settings' },
                  ].map((item, i) => (
                    <Link
                      key={i}
                      to={item.to}
                      onClick={() => setDropOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-white/60 hover:text-white hover:bg-white/5 transition-all duration-200"
                    >
                      <span className="text-white/30">{item.icon}</span>
                      {item.label}
                    </Link>
                  ))}

                  <div className="border-t border-white/8">
                    <button
                      onClick={() => { setDropOpen(false); setLogoutOpen(true) }}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/8 transition-all duration-200"
                    >
                      <ExitToAppOutlined style={{ fontSize: 15 }} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <Logout open={logoutOpen} handleClose={() => setLogoutOpen(false)} />
    </>
  )
}

export default ClientHeader
