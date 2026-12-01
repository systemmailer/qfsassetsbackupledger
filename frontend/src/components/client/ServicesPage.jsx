import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast, ToastContainer } from 'react-toastify'
import {
  AppsOutlined,
  EditOutlined,
  CheckCircleOutlined,
  CheckOutlined,
  CloseOutlined,
  RestartAltOutlined,
  StarOutlined,
} from '@mui/icons-material'
import CreateWithdrawal from './withdrawal/CreateWithdrawal'
import { PageShell, PageHeader, InfoBanner } from './shared/ClientPageUI'
import {
  ALL_QUICK_ACTIONS,
  DEFAULT_FAVORITE_IDS,
  getFavoriteActionIds,
  saveFavoriteActionIds,
} from './shared/quickActionsCatalog'

const CATEGORIES = ['Funds', 'Trading & Crypto', 'Wealth & Vault', 'Services', 'Wallet & Linking']

export default function ServicesPage() {
  const navigate = useNavigate()
  const [favoriteIds, setFavoriteIds] = useState(() => getFavoriteActionIds())
  const [draftIds, setDraftIds] = useState(() => getFavoriteActionIds())
  const [editing, setEditing] = useState(false)
  const [withdrawOpen, setWithdrawOpen] = useState(false)

  const pinnedActions = favoriteIds
    .map(id => ALL_QUICK_ACTIONS.find(a => a.id === id))
    .filter(Boolean)

  const startEditing = () => {
    setDraftIds(favoriteIds)
    setEditing(true)
  }

  const cancelEditing = () => {
    setDraftIds(favoriteIds)
    setEditing(false)
  }

  const toggleDraft = (id) => {
    setDraftIds(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id)
      if (prev.length >= 4) {
        toast.info('Select 4 favorites — tap an active one to swap it out.')
        return prev
      }
      return [...prev, id]
    })
  }

  const handleSave = () => {
    if (draftIds.length !== 4) {
      toast.error('Please select exactly 4 favorite actions.')
      return
    }
    const saved = saveFavoriteActionIds(draftIds)
    setFavoriteIds(saved)
    setEditing(false)
    toast.success('Dashboard quick actions updated!')
  }

  const handleResetDefault = () => {
    setDraftIds(DEFAULT_FAVORITE_IDS)
  }

  const handleActionClick = (action) => {
    if (editing) {
      toggleDraft(action.id)
      return
    }
    if (action.id === 'withdraw') {
      setWithdrawOpen(true)
      return
    }
    navigate(action.path)
  }

  return (
    <PageShell maxWidth="max-w-4xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<AppsOutlined style={{ fontSize: 22 }} />}
        title="Services & Action Center"
        subtitle={editing ? 'Pick 4 actions to pin to your Dashboard' : 'All QFS tools and quick actions'}
        action={
          editing ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetDefault}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-white/60 bg-white/5 border border-white/10 hover:text-white transition-colors"
                title="Reset to default 4"
              >
                <RestartAltOutlined style={{ fontSize: 15 }} />
                <span className="hidden sm:inline">Reset</span>
              </button>
              <button
                type="button"
                onClick={cancelEditing}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-white/60 bg-white/5 border border-white/10 hover:text-white transition-colors"
              >
                <CloseOutlined style={{ fontSize: 15 }} />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={draftIds.length !== 4}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 transition-colors"
              >
                <CheckOutlined style={{ fontSize: 15 }} />
                <span>Save ({draftIds.length}/4)</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 hover:bg-emerald-500/20 transition-all"
            >
              <EditOutlined style={{ fontSize: 14 }} />
              <span>Edit Favorites</span>
            </button>
          )
        }
      />

      {editing && (
        <InfoBanner icon={<StarOutlined style={{ fontSize: 18 }} />} className="mb-6">
          Tap services below to customize the <strong className="text-white">4 Quick Actions</strong> shown on your Dashboard ({draftIds.length}/4 selected).
        </InfoBanner>
      )}

      {/* Pinned / Current Favorites */}
      <div className="bg-white/3 border border-white/8 rounded-2xl p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
            {editing ? `Selected Favorites (${draftIds.length}/4)` : 'Pinned to Dashboard'}
          </p>
          {!editing && (
            <span className="text-[10px] font-semibold text-emerald-400">Shown on Home</span>
          )}
        </div>
        <div className="grid grid-cols-4 gap-2.5">
          {(editing
            ? draftIds.map(id => ALL_QUICK_ACTIONS.find(a => a.id === id)).filter(Boolean)
            : pinnedActions
          ).map(a => (
            <button
              key={a.id}
              type="button"
              onClick={() => handleActionClick(a)}
              className="relative flex flex-col items-center gap-2 p-3 rounded-xl bg-emerald-500/8 border border-emerald-500/25 hover:bg-emerald-500/15 transition-all"
            >
              {editing && (
                <span className="absolute top-1.5 right-1.5 text-emerald-400">
                  <CheckCircleOutlined style={{ fontSize: 14 }} />
                </span>
              )}
              <a.Icon style={{ fontSize: 20 }} className="text-emerald-400" />
              <span className="text-[11px] font-semibold text-white text-center leading-tight">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* All Services by Category */}
      <div className="space-y-5">
        {CATEGORIES.map(category => {
          const items = ALL_QUICK_ACTIONS.filter(a => a.category === category)
          if (!items.length) return null
          return (
            <div key={category} className="bg-white/3 border border-white/8 rounded-2xl p-4">
              <p className="text-[10px] font-bold text-white/35 uppercase tracking-widest mb-3">{category}</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {items.map(a => {
                  const isSelected = editing && draftIds.includes(a.id)
                  const isPinned = !editing && favoriteIds.includes(a.id)
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => handleActionClick(a)}
                      className={`relative flex flex-col items-center gap-2 p-3.5 rounded-xl border transition-all group ${
                        isSelected
                          ? 'bg-emerald-500/12 border-emerald-500/40'
                          : isPinned
                          ? 'bg-white/4 border-emerald-500/20 hover:bg-emerald-500/10'
                          : 'bg-white/2 border-white/6 hover:bg-emerald-500/8 hover:border-emerald-500/25'
                      }`}
                    >
                      {editing && (
                        <span className={`absolute top-1.5 right-1.5 transition-colors ${isSelected ? 'text-emerald-400' : 'text-white/15'}`}>
                          <CheckCircleOutlined style={{ fontSize: 15 }} />
                        </span>
                      )}
                      <a.Icon
                        style={{ fontSize: 20 }}
                        className={isSelected ? 'text-emerald-400' : 'text-white/55 group-hover:text-emerald-400 transition-colors'}
                      />
                      <span className={`text-[11px] font-semibold text-center leading-tight ${
                        isSelected ? 'text-white' : 'text-white/65 group-hover:text-white transition-colors'
                      }`}>
                        {a.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <CreateWithdrawal open={withdrawOpen} handleClose={() => setWithdrawOpen(false)} />
    </PageShell>
  )
}
