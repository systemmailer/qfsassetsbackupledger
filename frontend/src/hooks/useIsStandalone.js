import { useState, useEffect } from 'react'

const useIsStandalone = () => {
  const [standalone, setStandalone] = useState(
    () => window.matchMedia('(display-mode: standalone)').matches
      || window.navigator.standalone === true // iOS Safari
  )

  useEffect(() => {
    const mq = window.matchMedia('(display-mode: standalone)')
    const handler = (e) => setStandalone(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  return standalone
}

export default useIsStandalone
