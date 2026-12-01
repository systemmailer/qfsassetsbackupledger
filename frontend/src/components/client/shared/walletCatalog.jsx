import React, { useState } from 'react'
import { CircularProgress } from '@mui/material'
import {
  DeleteOutlined,
  StarOutlined,
  StarBorderOutlined,
} from '@mui/icons-material'
import { StatusBadge } from './ClientPageUI'

export const WALLET_TYPES = [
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
  { value: 'other',         label: 'Other',         img: '/other.png' },
]

export const WALLET_IMG = Object.fromEntries(WALLET_TYPES.map(w => [w.value, w.img]))

/** Wallet brand icon with initial-letter fallback when image is missing or fails to load. */
export function WalletBrandIcon({ src, label, size = 28 }) {
  const [err, setErr] = useState(false)
  if (!src || err) {
    return (
      <div
        className="rounded-lg bg-white/10 flex items-center justify-center font-bold text-white/60 uppercase flex-shrink-0"
        style={{ width: size, height: size, fontSize: Math.round(size * 0.44) }}
      >
        {label?.[0] ?? '?'}
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={label}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="rounded-lg object-contain block flex-shrink-0"
      onError={() => setErr(true)}
    />
  )
}

/** Shared linked-wallet card row with primary toggle and delete action. */
export function LinkedWalletRow({ wallet, onSetPrimary, onDelete, primaryId, deletingId }) {
  return (
    <div
      className={`rounded-2xl p-4 flex items-center gap-4 border transition-all duration-200 ${
        wallet.isPrimary
          ? 'bg-emerald-500/8 border-emerald-500/35'
          : 'bg-white/3 border-white/8 hover:border-white/15'
      }`}
    >
      <div className="w-10 h-10 rounded-xl bg-white/6 border border-white/8 flex items-center justify-center flex-shrink-0">
        <WalletBrandIcon src={WALLET_IMG[wallet.walletType]} label={wallet.walletType} size={26} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className="text-sm font-bold text-white capitalize">
            {wallet.walletType?.replace(/_/g, ' ')}
          </span>
          {wallet.isPrimary && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              Primary
            </span>
          )}
          <StatusBadge status={wallet.status} />
        </div>
        <p className="text-xs text-white/40 capitalize">
          {wallet.securityType?.replace(/_/g, ' ')} ·{' '}
          {new Date(wallet.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={() => onSetPrimary(wallet._id)}
          disabled={wallet.isPrimary || !!primaryId}
          title={wallet.isPrimary ? 'Primary wallet' : 'Set as primary'}
          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
            wallet.isPrimary
              ? 'bg-emerald-500/15 border-emerald-500/30 cursor-default'
              : 'bg-white/4 border-white/10 hover:border-emerald-500/35 hover:bg-emerald-500/10'
          } disabled:opacity-60`}
        >
          {primaryId === wallet._id ? (
            <CircularProgress size={14} style={{ color: '#10b981' }} />
          ) : wallet.isPrimary ? (
            <StarOutlined style={{ fontSize: 16, color: '#10b981' }} />
          ) : (
            <StarBorderOutlined style={{ fontSize: 16, color: 'rgba(255,255,255,0.45)' }} />
          )}
        </button>

        <button
          type="button"
          onClick={() => onDelete(wallet._id)}
          disabled={!!deletingId}
          title="Remove wallet"
          className="w-9 h-9 rounded-xl border border-red-500/20 bg-red-500/8 hover:bg-red-500/15 flex items-center justify-center transition-all disabled:opacity-50"
        >
          {deletingId === wallet._id ? (
            <CircularProgress size={14} style={{ color: '#ef4444' }} />
          ) : (
            <DeleteOutlined style={{ fontSize: 16, color: '#f87171' }} />
          )}
        </button>
      </div>
    </div>
  )
}

