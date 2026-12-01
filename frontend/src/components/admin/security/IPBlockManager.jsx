import React, { useState } from 'react'
import { toast, ToastContainer } from 'react-toastify'
import { CircularProgress } from '@mui/material'
import {
  LockOpenOutlined, SearchOutlined, BlockOutlined,
  CheckCircleOutlined, WarningAmberOutlined, InfoOutlined,
} from '@mui/icons-material'
import useAxiosPrivate from '../../../hooks/useAxiosPrivate'
import baseURL from '../../../shared/baseURL'

export default function IPBlockManager() {
  const axiosPrivate = useAxiosPrivate()

  const [ip, setIp]                 = useState('')
  const [checking, setChecking]     = useState(false)
  const [unblocking, setUnblocking] = useState(false)
  const [result, setResult]         = useState(null)

  const isValidIP = (val) =>
    /^(\d{1,3}\.){3}\d{1,3}$/.test(val) || /^[a-f0-9:]+$/i.test(val)

  const handleCheck = async () => {
    if (!ip.trim()) return toast.error('Enter an IP address')
    if (!isValidIP(ip.trim())) return toast.error('Invalid IP address format')
    setChecking(true)
    setResult(null)
    try {
      const res = await axiosPrivate.get(`${baseURL}login/check-ip`, { params: { ip: ip.trim() } })
      setResult(res.data)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to check IP')
    } finally { setChecking(false) }
  }

  const handleUnblock = async () => {
    if (!ip.trim()) return toast.error('Enter an IP address')
    setUnblocking(true)
    try {
      await axiosPrivate.delete(`${baseURL}login/unblock-ip`, { data: { ip: ip.trim() } })
      toast.success(`IP ${ip.trim()} has been unblocked`)
      setResult(prev => prev ? { ...prev, blocked: false, attempts: 0 } : null)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to unblock IP')
    } finally { setUnblocking(false) }
  }

  const resetTime = result?.resetTime
    ? new Date(result.resetTime).toLocaleString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : null

  return (
    <div className="w-full">
      <ToastContainer />

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">IP Block Manager</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Check and unblock IP addresses locked out by the login rate limiter
        </p>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 mb-8">
        <InfoOutlined className="text-blue-500 dark:text-blue-400 flex-shrink-0 mt-0.5" fontSize="small" />
        <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
          IPs are automatically blocked after <strong>5 failed login attempts</strong> within a 24-hour window.
          Blocks reset automatically on server restart or after 24 hours. Use this tool to manually unblock
          a legitimate user who has been locked out.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── Search panel ── */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
            <SearchOutlined className="text-gray-500 dark:text-gray-400" fontSize="small" />
            Look Up IP Address
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                IP Address
              </label>
              <input
                type="text"
                value={ip}
                onChange={e => { setIp(e.target.value); setResult(null) }}
                onKeyDown={e => e.key === 'Enter' && handleCheck()}
                placeholder="e.g. 192.168.1.1"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Ask the user to visit whatismyip.com and share their IP
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCheck}
                disabled={checking || !ip.trim()}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
              >
                {checking
                  ? <><CircularProgress size={14} style={{ color: '#fff' }} /> Checking…</>
                  : <><SearchOutlined fontSize="small" /> Check IP</>
                }
              </button>

              <button
                onClick={handleUnblock}
                disabled={unblocking || !ip.trim()}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
              >
                {unblocking
                  ? <><CircularProgress size={14} style={{ color: '#fff' }} /> Unblocking…</>
                  : <><LockOpenOutlined fontSize="small" /> Unblock IP</>
                }
              </button>
            </div>
          </div>
        </div>

        {/* ── Result panel ── */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
            <InfoOutlined className="text-gray-500 dark:text-gray-400" fontSize="small" />
            IP Status
          </h2>

          {!result ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <SearchOutlined style={{ fontSize: 36 }} className="text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-sm text-gray-400 dark:text-gray-500">
                Enter an IP address and click Check IP to see its status
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Status badge */}
              <div className={`flex items-center gap-3 p-4 rounded-xl border ${
                result.blocked
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                  : 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
              }`}>
                {result.blocked
                  ? <BlockOutlined className="text-red-500 flex-shrink-0" />
                  : <CheckCircleOutlined className="text-emerald-500 flex-shrink-0" />
                }
                <div>
                  <p className={`text-sm font-bold ${result.blocked ? 'text-red-700 dark:text-red-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
                    {result.blocked ? 'IP is currently BLOCKED' : 'IP is not blocked'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 font-mono">{result.ip}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="divide-y divide-gray-100 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                {[
                  { label: 'Failed Attempts', value: `${result.attempts} / 5` },
                  { label: 'Block Expires',   value: resetTime || 'N/A' },
                  { label: 'Auto-reset',      value: 'On server restart or after 24h' },
                ].map(r => (
                  <div key={r.label} className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800">
                    <span className="text-sm text-gray-500 dark:text-gray-400">{r.label}</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{r.value}</span>
                  </div>
                ))}
              </div>

              {/* Unblock hint */}
              {result.blocked && (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                  <WarningAmberOutlined className="text-amber-500 flex-shrink-0 mt-0.5" fontSize="small" />
                  <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
                    This IP is blocked. If this is a legitimate user, click <strong>Unblock IP</strong> to restore their access immediately.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* How it works */}
      <div className="card p-6 mt-6">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">How to resolve a blocked user</h2>
        <ol className="space-y-2">
          {[
            'User contacts support saying they cannot log in.',
            'Ask the user to visit whatismyip.com and share their IP address.',
            'Enter the IP above and click Check IP to confirm the block.',
            'Click Unblock IP — the user can log in immediately.',
            'Advise the user to reset their password if they suspect unauthorized access.',
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
