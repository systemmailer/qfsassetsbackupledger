import React, { useState } from 'react'
import axios from 'axios'
import { toast, ToastContainer } from 'react-toastify'
import { CircularProgress } from '@mui/material'
import {
  LinkOutlined,
  AccountBalanceOutlined,
  CreditCardOutlined,
  CurrencyBitcoinOutlined,
  WarningAmberOutlined,
  ShieldOutlined,
} from '@mui/icons-material'
import useAuth from '../../hooks/useAuth'
import baseURL from '../../shared/baseURL'
import {
  PageShell,
  PageHeader,
  TabBar,
  InfoBanner,
  inputCls,
  labelCls,
  primaryBtnCls,
} from './shared/ClientPageUI'

const BANKS = [
  { value: 'chase',           label: 'Chase',           img: '/chaseb.png' },
  { value: 'bank_of_america', label: 'Bank of America', img: '/bamerica.png' },
  { value: 'wells_fargo',     label: 'Wells Fargo',     img: '/wellsfargo.png' },
  { value: 'citibank',        label: 'Citibank',        img: '/citibank.png' },
  { value: 'us_bank',         label: 'US Bank',         img: '/usbank.jpeg' },
  { value: 'td_bank',         label: 'TD Bank',         img: '/tdbank.png' },
  { value: 'pnc',             label: 'PNC Bank',        img: '/pncbank.png' },
  { value: 'capital_one',     label: 'Capital One',     img: '/capitalone.png' },
  { value: 'ally',            label: 'Ally Bank',       img: '/allybank.png' },
  { value: 'discover',        label: 'Discover',        img: '/discoverbank.jpeg' },
  { value: 'other_bank',      label: 'Other Bank',      img: '/other.png' },
]

const ALT_PLATFORMS = [
  { value: 'venmo',      label: 'Venmo',      img: '/venmo.png' },
  { value: 'cashapp',    label: 'Cash App',   img: '/cashapp.png' },
  { value: 'paypal',     label: 'PayPal',     img: '/paypal.png' },
  { value: 'zelle',      label: 'Zelle',      img: '/zelle.jpeg' },
  { value: 'apple_pay',  label: 'Apple Pay',  img: '/applepay.png' },
  { value: 'google_pay', label: 'Google Pay', img: '/gpay.jpeg' },
  { value: 'chime',      label: 'Chime',      img: '/chime.png' },
  { value: 'revolut',    label: 'Revolut',    img: '/revlut.jpeg' },
  { value: 'wise',       label: 'Wise',       img: '/wise.png' },
  { value: 'other_alt',  label: 'Other',      img: '/other.png' },
]

const COINS = [
  { value: 'metamask',      label: 'MetaMask',      img: '/metamask.png' },
  { value: 'trust_wallet',  label: 'Trust Wallet',  img: '/trustwallet.jpeg' },
  { value: 'ledger',        label: 'Ledger',        img: '/ledger.png' },
  { value: 'trezor',        label: 'Trezor',        img: '/trezor.jpeg' },
  { value: 'phantom',       label: 'Phantom',       img: '/phantom.png' },
  { value: 'coinbase',      label: 'Coinbase',      img: '/coiinbase.png' },
  { value: 'exodus',        label: 'Exodus',        img: '/exodus.jpeg' },
  { value: 'binance',       label: 'Binance',       img: '/binance.jpeg' },
  { value: 'kraken',        label: 'Kraken',        img: '/kraken.jpeg' },
  { value: 'okx',           label: 'OKX',           img: '/okx.png' },
  { value: 'bybit',         label: 'Bybit',         img: '/bybit.png' },
  { value: 'kucoin',        label: 'KuCoin',        img: '/kucoin.png' },
  { value: 'crypto_com',    label: 'Crypto.com',    img: '/cryptocom.jpeg' },
  { value: 'atomic',        label: 'Atomic',        img: '/atomic.png' },
  { value: 'myetherwallet', label: 'MyEtherWallet', img: '/myether.png' },
  { value: 'rainbow',       label: 'Rainbow',       img: '/rainbow.jpeg' },
  { value: 'argent',        label: 'Argent',        img: '/argent.png' },
  { value: 'zerion',        label: 'Zerion',        img: '/zerion.png' },
  { value: 'imtoken',       label: 'imToken',       img: '/imtoken.jpeg' },
  { value: 'safepal',       label: 'SafePal',       img: '/safepal.png' },
]

const SEC_TYPES = [
  { value: 'secret_phrase', label: 'Secret / Seed Phrase', desc: '12 or 24 seed words' },
  { value: 'private_key',   label: 'Private Key',          desc: 'Hex private key' },
  { value: 'keystore',      label: 'Keystore File',        desc: 'JSON + password' },
]

const BrandIcon = ({ src, label }) => {
  const [err, setErr] = useState(false)
  if (!src || err) {
    return (
      <div className="w-7 h-7 rounded-md bg-white/10 flex items-center justify-center text-xs font-bold text-white/60">
        {label?.[0] ?? '?'}
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={label}
      className="w-7 h-7 rounded-md object-contain"
      onError={() => setErr(true)}
    />
  )
}

const PlatformGrid = ({ title, items, selected, onSelect, colsClass = 'grid-cols-2 sm:grid-cols-4' }) => (
  <div className="mb-6">
    <p className={labelCls}>{title}</p>
    <div className={`grid ${colsClass} gap-2.5`}>
      {items.map(item => {
        const active = selected === item.value
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onSelect(item.value)}
            className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all duration-200 ${
              active
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-white/3 border-white/8 hover:border-white/15 hover:bg-white/5'
            }`}
          >
            <BrandIcon src={item.img} label={item.label} />
            <span className={`text-[11px] font-semibold text-center leading-tight ${active ? 'text-emerald-400' : 'text-white/60'}`}>
              {item.label}
            </span>
          </button>
        )
      })}
    </div>
  </div>
)

const OTPNotice = () => (
  <InfoBanner tone="amber" icon={<WarningAmberOutlined style={{ fontSize: 16 }} />} className="mb-4">
    You may be asked to provide a one-time password (OTP) sent to your registered email or phone to complete verification.
  </InfoBanner>
)

const StatusMessages = ({ error, success }) => (
  <>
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
  </>
)

function BankForm({ onSuccess }) {
  const { auth } = useAuth()
  const [bank, setBank] = useState('')
  const [form, setForm] = useState({ fullName: '', accountNumber: '', routingNumber: '', email: '', username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await axios.post(
        `${baseURL}multilink`,
        { category: 'bank', platform: bank, ...form },
        { headers: { Authorization: `Bearer ${auth?.accessToken}` } }
      )
      setSuccess('Bank linked! Pending admin verification.')
      toast.success('Bank linked! Pending admin verification.')
      setTimeout(() => {
        setSuccess(''); setBank('')
        setForm({ fullName: '', accountNumber: '', routingNumber: '', email: '', username: '', password: '' })
        onSuccess?.()
      }, 1800)
    } catch (err) {
      setError(err?.response?.data?.error || 'Something went wrong.')
    } finally { setLoading(false) }
  }

  return (
    <>
      <PlatformGrid
        title="Select Bank"
        items={BANKS}
        selected={bank}
        onSelect={(val) => { setBank(val); setError('') }}
      />

      {bank && (
        <form onSubmit={handleSubmit} className="bg-white/3 border border-white/8 rounded-2xl p-6 space-y-4">
          <OTPNotice />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Full Name on Account</label>
              <input required placeholder="John Doe" value={form.fullName} onChange={e => set('fullName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Email Address</label>
              <input required type="email" placeholder="you@email.com" value={form.email} onChange={e => set('email', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Account Number</label>
              <input required placeholder="000123456789" value={form.accountNumber} onChange={e => set('accountNumber', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Routing Number</label>
              <input required placeholder="021000021" value={form.routingNumber} onChange={e => set('routingNumber', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Online Banking Username</label>
              <input required placeholder="Username" value={form.username} onChange={e => set('username', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Online Banking Password</label>
              <input required type="password" placeholder="Password" value={form.password} onChange={e => set('password', e.target.value)} className={inputCls} />
            </div>
          </div>
          <StatusMessages error={error} success={success} />
          <button type="submit" disabled={loading} className={primaryBtnCls}>
            {loading ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Submitting…</> : 'Link Bank Account'}
          </button>
        </form>
      )}
    </>
  )
}

function VenmoFields({ form, set }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className={labelCls}>Venmo Username</label>
        <input required placeholder="@username" value={form.username} onChange={e => set('username', e.target.value)} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Venmo $Tag</label>
        <input required placeholder="$YourTag" value={form.tag} onChange={e => set('tag', e.target.value)} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Email Address</label>
        <input required type="email" placeholder="you@email.com" value={form.email} onChange={e => set('email', e.target.value)} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Phone Number</label>
        <input required type="tel" placeholder="+1 555 000 0000" value={form.phone} onChange={e => set('phone', e.target.value)} className={inputCls} />
      </div>
    </div>
  )
}

function GenericAltFields({ form, set }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className={labelCls}>Email Address</label>
        <input required type="email" placeholder="you@email.com" value={form.email} onChange={e => set('email', e.target.value)} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Username / Handle</label>
        <input required placeholder="Username or $Cashtag" value={form.username} onChange={e => set('username', e.target.value)} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Password</label>
        <input required type="password" placeholder="Password" value={form.password} onChange={e => set('password', e.target.value)} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Phone Number <span className="text-white/20 normal-case font-normal">(optional)</span></label>
        <input type="tel" placeholder="+1 555 000 0000" value={form.phone} onChange={e => set('phone', e.target.value)} className={inputCls} />
      </div>
    </div>
  )
}

function AltForm({ onSuccess }) {
  const { auth } = useAuth()
  const [platform, setPlatform] = useState('')
  const [form, setForm] = useState({ email: '', username: '', tag: '', phone: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await axios.post(
        `${baseURL}multilink`,
        { category: 'alt', platform, ...form },
        { headers: { Authorization: `Bearer ${auth?.accessToken}` } }
      )
      setSuccess('Account linked! Pending admin verification.')
      toast.success('Account linked! Pending admin verification.')
      setTimeout(() => {
        setSuccess(''); setPlatform('')
        setForm({ email: '', username: '', tag: '', phone: '', password: '' })
        onSuccess?.()
      }, 1800)
    } catch (err) {
      setError(err?.response?.data?.error || 'Something went wrong.')
    } finally { setLoading(false) }
  }

  return (
    <>
      <PlatformGrid
        title="Select Platform"
        items={ALT_PLATFORMS}
        selected={platform}
        onSelect={(val) => { setPlatform(val); setError('') }}
      />

      {platform && (
        <form onSubmit={handleSubmit} className="bg-white/3 border border-white/8 rounded-2xl p-6 space-y-4">
          <OTPNotice />
          {platform === 'venmo' ? <VenmoFields form={form} set={set} /> : <GenericAltFields form={form} set={set} />}
          <StatusMessages error={error} success={success} />
          <button type="submit" disabled={loading} className={primaryBtnCls}>
            {loading ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Submitting…</> : 'Link Account'}
          </button>
        </form>
      )}
    </>
  )
}

function CryptoForm({ onSuccess }) {
  const { auth } = useAuth()
  const [coin, setCoin] = useState('')
  const [secType, setSecType] = useState('')
  const [form, setForm] = useState({ seedPhrase: '', privateKey: '', keystoreJson: '', keystorePassword: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!secType) { setError('Please select a security type.'); return }
    setError(''); setLoading(true)
    try {
      await axios.post(
        `${baseURL}multilink`,
        { category: 'crypto', platform: coin, securityType: secType, ...form },
        { headers: { Authorization: `Bearer ${auth?.accessToken}` } }
      )
      setSuccess('Wallet linked! Pending admin verification.')
      toast.success('Wallet linked! Pending admin verification.')
      setTimeout(() => {
        setSuccess(''); setCoin(''); setSecType('')
        setForm({ seedPhrase: '', privateKey: '', keystoreJson: '', keystorePassword: '' })
        onSuccess?.()
      }, 1800)
    } catch (err) {
      setError(err?.response?.data?.error || 'Something went wrong.')
    } finally { setLoading(false) }
  }

  return (
    <>
      <PlatformGrid
        title="Select Wallet"
        items={COINS}
        selected={coin}
        colsClass="grid-cols-2 sm:grid-cols-4 md:grid-cols-5"
        onSelect={(val) => { setCoin(val); setSecType(''); setError('') }}
      />

      {coin && (
        <form onSubmit={handleSubmit} className="bg-white/3 border border-white/8 rounded-2xl p-6 space-y-4">
          <OTPNotice />
          <div>
            <label className={labelCls}>Security Type</label>
            <select
              required
              value={secType}
              onChange={e => { setSecType(e.target.value); setError('') }}
              className={`${inputCls} appearance-none cursor-pointer`}
            >
              <option value="" className="bg-[#0d0d18]">— Select security type —</option>
              {SEC_TYPES.map(s => (
                <option key={s.value} value={s.value} className="bg-[#0d0d18]">
                  {s.label} — {s.desc}
                </option>
              ))}
            </select>
          </div>

          {secType === 'secret_phrase' && (
            <div>
              <label className={labelCls}>Secret / Seed Phrase (space-separated)</label>
              <textarea
                required
                rows={3}
                placeholder="word1 word2 word3 …"
                value={form.seedPhrase}
                onChange={e => set('seedPhrase', e.target.value)}
                className={`${inputCls} resize-y`}
              />
            </div>
          )}

          {secType === 'private_key' && (
            <div>
              <label className={labelCls}>Private Key</label>
              <input
                required
                type="password"
                placeholder="0x…"
                value={form.privateKey}
                onChange={e => set('privateKey', e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
          )}

          {secType === 'keystore' && (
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
                  placeholder="Keystore password"
                  value={form.keystorePassword}
                  onChange={e => set('keystorePassword', e.target.value)}
                  className={inputCls}
                />
              </div>
            </>
          )}

          <StatusMessages error={error} success={success} />

          <button type="submit" disabled={loading || !secType} className={primaryBtnCls}>
            {loading ? <><CircularProgress size={16} style={{ color: '#fff' }} /> Submitting…</> : 'Link Crypto Wallet'}
          </button>
        </form>
      )}
    </>
  )
}

export default function MultiLinkPage() {
  const [tab, setTab] = useState('bank')

  return (
    <PageShell maxWidth="max-w-3xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<LinkOutlined style={{ fontSize: 22 }} />}
        title="Multi-Link Account"
        subtitle="Connect bank accounts, payment apps, and external crypto wallets"
      />

      <TabBar
        fullWidth
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'bank',   label: 'Banks',       icon: <AccountBalanceOutlined style={{ fontSize: 15 }} /> },
          { key: 'alt',    label: 'Alternative', icon: <CreditCardOutlined style={{ fontSize: 15 }} /> },
          { key: 'crypto', label: 'Wallets',     icon: <CurrencyBitcoinOutlined style={{ fontSize: 15 }} /> },
        ]}
      />

      {tab === 'bank'   && <BankForm />}
      {tab === 'alt'    && <AltForm />}
      {tab === 'crypto' && <CryptoForm />}

      <div className="flex items-center justify-center gap-2 mt-6 text-[11px] text-white/30">
        <ShieldOutlined style={{ fontSize: 13, color: '#10b981' }} />
        <span>Your credentials are encrypted and reviewed only by authorized admins.</span>
      </div>
    </PageShell>
  )
}
