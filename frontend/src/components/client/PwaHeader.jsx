import React, { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useContext } from 'react'
import AuthContext from '../../context/AuthProvider'
import baseURL from '../../shared/baseURL'
import { useQuery } from 'react-query'
import useFetch from '../../hooks/useFetch'
import { ShieldOutlined, NotificationsOutlined, FiberManualRecordOutlined } from '@mui/icons-material'

const PwaHeader = () => {
  const { auth } = useContext(AuthContext)
  const fetch = useFetch()
  const id = auth?.user?._id
  const url = `${baseURL}inappmessage/receiver`

  const getMessages = useCallback(async () => {
    try { return (await fetch(`${url}/${id}`, auth.accessToken)).data }
    catch { return { result: [] } }
  }, [url, id, auth.accessToken, fetch])

  const { data } = useQuery(['inappmessages', id], getMessages, {
    enabled: !!id, keepPreviousData: true, staleTime: 10000, refetchOnMount: 'always',
  })

  const unread = data?.result?.filter(m => !m.read).length || 0
  const username = auth?.user?.username || auth?.user?.firstname?.toLowerCase() || 'user'

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0d0d18]/95 backdrop-blur-xl border-b border-white/8"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#00f5ff]/40 to-transparent" />
      <div className="flex items-center justify-between h-full px-4">
        <Link to="/user" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg overflow-hidden">
            <img src="/qfslogo.png" alt="" className="size-full" />
          </div>
          <span className="text-xs font-black text-white tracking-wider">WEB3 <span className="text-[#00f5ff]">QFS</span></span>
        </Link>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/4 border border-white/8">
          <FiberManualRecordOutlined style={{ fontSize: 7, color: '#22c55e' }} className="animate-pulse" />
          <span className="text-xs font-bold text-white/70 truncate max-w-[100px]">{username}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#00f5ff]/8 border border-[#00f5ff]/20">
            <ShieldOutlined style={{ fontSize: 12, color: '#00f5ff' }} />
            <span className="text-[10px] font-bold text-[#00f5ff]">Secured</span>
          </div>
          <Link to="/user/notifications"
            className="relative w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all">
            <NotificationsOutlined style={{ fontSize: 16 }} />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[9px] font-black text-white flex items-center justify-center ring-2 ring-[#0a0a0f]">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}

export default PwaHeader
