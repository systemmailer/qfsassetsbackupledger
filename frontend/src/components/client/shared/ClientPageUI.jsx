import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircularProgress } from '@mui/material'
import {
  ArrowBackOutlined,
  CheckCircleOutlined,
  ContentCopyOutlined,
} from '@mui/icons-material'

export const inputCls =
  'w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/25 focus:outline-none focus:border-emerald-500/50 transition-all duration-200'

export const labelCls =
  'block mb-1.5 text-[10px] font-bold text-white/40 uppercase tracking-widest'

export const primaryBtnCls =
  'w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2'

export const STATUS_CLASSES = {
  pending:      'text-amber-400 bg-amber-500/10 border-amber-500/20',
  processing:   'text-sky-400 bg-sky-500/10 border-sky-500/20',
  under_review: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
  verified:     'text-sky-400 bg-sky-500/10 border-sky-500/20',
  confirmed:    'text-sky-400 bg-sky-500/10 border-sky-500/20',
  approved:     'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  active:       'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  completed:    'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  delivered:    'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  redeemed:     'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  resolved:     'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  paid:         'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  unlocked:     'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  shipped:      'text-teal-400 bg-teal-500/10 border-teal-500/20',
  suspended:    'text-amber-400 bg-amber-500/10 border-amber-500/20',
  broken_early: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  rejected:     'text-red-400 bg-red-500/10 border-red-500/20',
  declined:     'text-red-400 bg-red-500/10 border-red-500/20',
  closed:       'text-red-400 bg-red-500/10 border-red-500/20',
}

/** Shared page wrapper matching the ClientDashb obsidian canvas and spacing. */
export function PageShell({ children, maxWidth = 'max-w-5xl' }) {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white px-4 py-6 md:px-6 lg:px-8">
      <div className={`${maxWidth} mx-auto`}>{children}</div>
    </div>
  )
}

/** Unified page header with optional back navigation, emerald icon badge, and right-aligned action. */
export function PageHeader({ icon, title, subtitle, backTo = '/user', backLabel = 'Dashboard', action }) {
  const navigate = useNavigate()
  return (
    <div className="mb-6">
      {backTo && (
        <button
          type="button"
          onClick={() => navigate(backTo)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/40 hover:text-emerald-400 transition-colors mb-4"
        >
          <ArrowBackOutlined style={{ fontSize: 14 }} />
          <span>Back to {backLabel}</span>
        </button>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {icon && (
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
              {icon}
            </div>
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">{title}</h1>
            {subtitle && <p className="text-xs text-white/40 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    </div>
  )
}

/** Segmented emerald tab bar used across Quick Action pages. */
export function TabBar({ tabs, active, onChange, fullWidth = false }) {
  return (
    <div className={`gap-1 p-1 rounded-xl bg-white/3 border border-white/8 mb-6 ${fullWidth ? 'flex' : 'inline-flex flex-wrap'}`}>
      {tabs.map(t => {
        const isActive = active === t.key
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onChange(t.key)}
            className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 border ${
              fullWidth ? 'flex-1' : ''
            } ${
              isActive
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                : 'border-transparent text-white/45 hover:text-white hover:bg-white/5'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        )
      })}
    </div>
  )
}

const BANNER_TONES = {
  emerald: 'bg-emerald-500/8 border-emerald-500/20 text-emerald-400',
  amber:   'bg-amber-500/8 border-amber-500/20 text-amber-400',
  red:     'bg-red-500/8 border-red-500/20 text-red-400',
}

/** Consistent glass alert/info banner. */
export function InfoBanner({ icon, children, tone = 'emerald', className = '' }) {
  const toneCls = BANNER_TONES[tone] || BANNER_TONES.emerald
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${toneCls} ${className}`}>
      {icon && <span className="flex-shrink-0 mt-0.5">{icon}</span>}
      <div className="text-xs text-white/65 leading-relaxed">{children}</div>
    </div>
  )
}

/** Unified copy-to-clipboard button. */
export function CopyButton({ text, small = false }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={`flex-shrink-0 flex items-center gap-1.5 rounded-lg font-bold transition-all duration-200 border ${
        small ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
      } ${
        copied
          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
          : 'bg-white/5 border-white/10 text-white/55 hover:text-white hover:border-emerald-500/30'
      }`}
    >
      {copied
        ? <><CheckCircleOutlined style={{ fontSize: 12 }} /> Copied</>
        : <><ContentCopyOutlined style={{ fontSize: 12 }} /> Copy</>
      }
    </button>
  )
}

/** Standardized semantic status pill. */
export function StatusBadge({ status }) {
  const key = status?.toLowerCase() || 'pending'
  const cls = STATUS_CLASSES[key] || STATUS_CLASSES.pending
  return (
    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border capitalize flex-shrink-0 ${cls}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  )
}

/** Centered emerald spinner state. */
export function LoadingState() {
  return (
    <div className="flex justify-center py-16">
      <CircularProgress size={26} style={{ color: '#10b981' }} />
    </div>
  )
}

/** Unified glass empty state. */
export function EmptyState({ icon, title, subtitle }) {
  return (
    <div className="bg-white/3 border border-white/8 rounded-2xl py-14 px-6 text-center">
      {icon && (
        <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center mx-auto mb-3 text-white/25">
          {icon}
        </div>
      )}
      <p className="text-sm font-semibold text-white/50">{title}</p>
      {subtitle && <p className="text-xs text-white/30 mt-1">{subtitle}</p>}
    </div>
  )
}
