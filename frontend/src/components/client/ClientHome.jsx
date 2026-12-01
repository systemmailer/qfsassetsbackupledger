import React from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import ClientHeader from './ClientHeader'
import BottomNav from './BottomNav'
import PwaHeader from './PwaHeader'
import PwaBottomNav from './PwaBottomNav'
import SmartsuppChat from '../utils/SmartsuppChat'
import useIsStandalone from '../../hooks/useIsStandalone'
import useAuth from '../../hooks/useAuth'
import { AdminPanelSettingsOutlined } from '@mui/icons-material'

const BackToAdminBanner = () => {
  const { setAuth } = useAuth()
  const navigate = useNavigate()
  const [returning, setReturning] = React.useState(false)

  const handleReturn = async () => {
    setReturning(true)
    const saved = localStorage.getItem('qfs_admin_session')
    if (!saved) return
    localStorage.removeItem('qfs_admin_session')
    // Restore admin auth — the admin's refreshToken cookie is still in the browser
    // so we clear auth to force PersistLogin to re-run useRefreshToken with the admin cookie
    setAuth({})
    // Small tick so PersistLogin picks up the cleared state, then navigate
    setTimeout(() => navigate('/admin'), 50)
  }

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[200] flex items-center justify-between px-4 py-2"
      style={{ background: 'linear-gradient(90deg,#7c3aed,#4f46e5)', boxShadow: '0 2px 12px rgba(124,58,237,0.5)' }}
    >
      <div className="flex items-center gap-2 text-white text-xs font-bold">
        <AdminPanelSettingsOutlined style={{ fontSize: 16 }} />
        Viewing as client (Admin session active)
      </div>
      <button
        onClick={handleReturn}
        disabled={returning}
        className="text-xs font-black text-white bg-white/20 hover:bg-white/30 px-3 py-1 rounded-lg transition-colors disabled:opacity-60"
      >
        {returning ? 'Returning…' : '← Back to Admin'}
      </button>
    </div>
  )
}

const ClientHome = () => {
  const isStandalone = useIsStandalone()
  const isImpersonating = !!localStorage.getItem('qfs_admin_session')

  return (
    <div className="antialiased bg-[#0a0a0f] min-h-screen">
      {isImpersonating && <BackToAdminBanner />}
      <ClientHeader />
      <main
        className={`min-h-screen bg-[#0a0a0f] pb-24 transition-colors duration-300 ${isImpersonating ? 'pt-10' : ''}`}
        style={{ paddingTop: isStandalone ? 'calc(56px + env(safe-area-inset-top))' : '80px' }}
      >
        <Outlet />
      </main>
      <BottomNav />
      {!isStandalone && <SmartsuppChat />}
    </div>
  )
}

export default ClientHome
