import { Outlet } from 'react-router-dom'
import { useState, useEffect } from 'react'
import useAuth from '../hooks/useAuth'
import useRefreshToken from '../hooks/useRefreshtoken'
import useIsStandalone from '../hooks/useIsStandalone'
import Loader from '../components/utils/Loader'
import SplashScreen from '../components/views/SplashScreen'

const PersistLogin = () => {
  const [isLoading, setIsLoading] = useState(true)
  const [splashDone, setSplashDone] = useState(false)
  const refresh = useRefreshToken()
  const { auth, persist } = useAuth()
  const isStandalone = useIsStandalone()

  useEffect(() => {
    let isMounted = true

    const verifyRefreshToken = async () => {
      try { await refresh() } catch { /* silent */ }
      finally { if (isMounted) setTimeout(() => setIsLoading(false), 1500) }
    }

    if (!auth?.accessToken) {
      verifyRefreshToken()
    } else {
      setTimeout(() => setIsLoading(false), isStandalone ? 2600 : 3000)
    }

    return () => { isMounted = false }
  }, [auth?.accessToken, refresh])

  if (!persist) return <Outlet />

  // Standalone: show splash while loading, then hand off
  if (isStandalone) {
    if (isLoading || !splashDone) {
      return <SplashScreen onDone={() => setSplashDone(true)} />
    }
    return <Outlet />
  }

  // Normal browser: existing behaviour
  if (isLoading) return <Loader />
  return <Outlet />
}

export default PersistLogin
