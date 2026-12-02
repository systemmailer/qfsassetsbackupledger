import React, { useState } from 'react'
import { useQuery, useQueryClient } from 'react-query'
import { toast, ToastContainer } from 'react-toastify'
import { CircularProgress } from '@mui/material'
import {
  AccountBalanceWalletOutlined,
  AddOutlined,
  ShieldOutlined,
} from '@mui/icons-material'
import useAxiosPrivate from '../../hooks/useAxiosPrivate'
import baseURL from '../../shared/baseURL'
import {
  PageShell,
  PageHeader,
  TabBar,
  LoadingState,
  EmptyState,
  inputCls,
  labelCls,
  primaryBtnCls,
} from './shared/ClientPageUI'
import {
  WALLET_TYPES,
  WalletBrandIcon,
  LinkedWalletRow,
} from './shared/walletCatalog'

const SECURITY_TYPES = [
  { value: 'recovery_phrase', label: 'Recovery Phrase', desc: '12 or 24 seed words' },
  { value: 'keystore',        label: 'Keystore File',   desc: 'JSON + password' },
  { value: 'private_key',     label: 'Private Key',     desc: 'Hex private key' },
]

export default function WalletLinkPage() {
  const axiosPrivate = useAxiosPrivate()
  const queryClient = useQueryClient()

  const [tab, setTab] = useState('mine')
  const [walletType, setWalletType] = useState('')
  const [securityType, setSecurityType] = useState('')
  const [form, setForm] = useState({ seedPhrase: '', privateKey: '', keystoreJson: '', keystorePassword: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [primaryId, setPrimaryId] = useState(null)

  const { data, isLoading: walletsLoading } = useQuery(
    ['my-wallets'],
    async () => (await axiosPrivate.get(`${baseURL}walletlink/mine`)).data,
    { staleTime: 10000, refetchOnMount: 'always' }
  )
  const wallets = data?.wallets || []

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleWalletTypeSelect = (val) => {
    setWalletType(val)
    setSecurityType('')
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!securityType) { setError('Please select how you want to link your wallet.'); return }
    setError(''); setLoading(true)
    try {
      await axiosPrivate.post(`${baseURL}walletlink`, { ...form, walletType, securityType })
      setSuccess('Wallet linked! Pending admin verification.')
      toast.success('Wallet linked! Pending admin verification.')
      queryClient.invalidateQueries(['my-wallets'])
      setTimeout(() => {
        setSuccess('')
        setTab('mine')
        setWalletType('')
        setSecurityType('')
        setForm({ seedPhrase: '', privateKey: '', keystoreJson: '', keystorePassword: '' })
      }, 1500)
    } catch (err) {
      const msg = err?.response?.data?.error || 'Something went wrong.'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    setDeletingId(id)
    try {
      await axiosPrivate.delete(`${baseURL}walletlink/${id}`)
      toast.success('Wallet removed')
      queryClient.invalidateQueries(['my-wallets'])
    } catch {
      toast.error('Failed to remove wallet')
    } finally { setDeletingId(null) }
  }

  const handleSetPrimary = async (id) => {
    setPrimaryId(id)
    try {
      await axiosPrivate.put(`${baseURL}walletlink/${id}/primary`)
      toast.success('Primary wallet updated')
      queryClient.invalidateQueries(['my-wallets'])
    } catch {
      toast.error('Failed to update primary wallet')
    } finally { setPrimaryId(null) }
  }

  return (
    <PageShell maxWidth="max-w-3xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<AccountBalanceWalletOutlined style={{ fontSize: 22 }} />}
        title="Wallet Management"
        subtitle="View connected wallets or link a new external wallet"
      />

      <TabBar
        fullWidth
        active={tab}
        onChange={setTab}
        tabs={[
          {
            key: 'mine',
            label: `My Wallets${wallets.length ? ` (${wallets.length})` : ''}`,
            icon: <AccountBalanceWalletOutlined style={{ fontSize: 15 }} />,
          },
          {
            key: 'link',
            label: 'Link Wallet',
            icon: <AddOutlined style={{ fontSize: 15 }} />,
          },
        ]}
      />

      {tab === 'mine' && (
        walletsLoading ? (
          <LoadingState />
        ) : wallets.length === 0 ? (
          <div className="space-y-4">
            <EmptyState
              icon={<AccountBalanceWalletOutlined style={{ fontSize: 28 }} />}
              title="No wallets linked yet"
              subtitle="Connect a hardware or Web3 wallet to sync with your QFS Assets Backup Ledger."
            />
            <button onClick={() => setTab('link')} className={primaryBtnCls}>
              <AddOutlined style={{ fontSize: 16 }} /> Link Your First Wallet
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {wallets.map(w => (
              <LinkedWalletRow
                key={w._id}
                wallet={w}
                onSetPrimary={handleSetPrimary}
                onDelete={handleDelete}
                primaryId={primaryId}
                deletingId={deletingId}
              />
            ))}
          </div>
        )
      )}

      {tab === 'link' && (
        <div className="space-y-6">
          <div>
            <p className={labelCls}>Step 1 — Select your wallet</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {WALLET_TYPES.map(w => {
                const active = walletType === w.value
                return (
                  <button
                    key={w.value}
                    type="button"
                    onClick={() => handleWalletTypeSelect(w.value)}
                    className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all duration-200 ${
                      active
                        ? 'bg-emerald-500/10 border-emerald-500/40'
                        : 'bg-white/3 border-white/8 hover:border-white/15 hover:bg-white/5'
                    }`}
                  >
                    <WalletBrandIcon src={w.img} label={w.label} size={28} />
                    <span className={`text-[11px] font-semibold text-center leading-tight ${active ? 'text-emerald-400' : 'text-white/60'}`}>
                      {w.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {walletType && (
            <form onSubmit={handleSubmit} className="bg-white/3 border border-white/8 rounded-2xl p-6 space-y-5">
              <div>
                <p className={labelCls}>Step 2 — How do you want to link?</p>
                <div className="space-y-2.5">
                  {SECURITY_TYPES.map(t => {
                    const active = securityType === t.value
                    return (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => { setSecurityType(t.value); setError('') }}
                        className={`w-full flex items-center gap-3.5 p-3.5 rounded-xl border text-left transition-all duration-200 ${
                          active
                            ? 'bg-emerald-500/10 border-emerald-500/40'
                            : 'bg-white/3 border-white/8 hover:border-white/15'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full flex-shrink-0 transition-all ${
                          active ? 'border-[5px] border-emerald-400' : 'border-2 border-white/30'
                        }`} />
                        <div>
                          <p className={`text-sm font-bold ${active ? 'text-emerald-400' : 'text-white'}`}>{t.label}</p>
                          <p className="text-xs text-white/40">{t.desc}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {securityType === 'recovery_phrase' && (
                <div>
                  <label className={labelCls}>Seed Phrase (space-separated words)</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="word1 word2 word3 ..."
                    value={form.seedPhrase}
                    onChange={e => set('seedPhrase', e.target.value)}
                    className={`${inputCls} resize-y`}
                  />
                </div>
              )}

              {securityType === 'keystore' && (
                <>
                  <div>
                    <label className={labelCls}>Keystore JSON</label>
                    <textarea
                      required
                      rows={4}
                      placeholder='{"version":3,"id":"...","crypto":{...}}'
                      value={form.keystoreJson}
                      onChange={e => set('keystoreJson', e.target.value)}
                      className={`${inputCls} font-mono text-xs resize-y`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Keystore Password</label>
                    <input
                      required
                      type="password"
                      placeholder="Enter keystore password"
                      value={form.keystorePassword}
                      onChange={e => set('keystorePassword', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </>
              )}

              {securityType === 'private_key' && (
                <div>
                  <label className={labelCls}>Private Key</label>
                  <input
                    required
                    type="password"
                    placeholder="0x..."
                    value={form.privateKey}
                    onChange={e => set('privateKey', e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              )}

              {error && (
                <div className="text-xs text-red-400 p-3 rounded-xl bg-red-500/8 border border-red-500/20">
                  {error}
                </div>
              )}
              {success && (
                <div className="text-xs text-emerald-400 p-3 rounded-xl bg-emerald-500/8 border border-emerald-500/20">
                  {success}
                </div>
              )}

              <button type="submit" disabled={loading || !securityType} className={primaryBtnCls}>
                {loading ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Linking…</> : 'Link Wallet'}
              </button>
            </form>
          )}

          <div className="flex items-center justify-center gap-2 text-[11px] text-white/30">
            <ShieldOutlined style={{ fontSize: 13, color: '#10b981' }} />
            <span>Your credentials are encrypted and reviewed only by authorized admins.</span>
          </div>
        </div>
      )}
    </PageShell>
  )
}
