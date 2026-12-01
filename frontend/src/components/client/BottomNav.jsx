import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  DashboardOutlined,
  AccountBalanceWalletOutlined,
  HistoryOutlined,
  SettingsOutlined,
  CreditCardOutlined,
  PieChartOutlined,
} from '@mui/icons-material'

const NAV_ITEMS = [
  { path: '/user',              label: 'Home',     Icon: DashboardOutlined,           exact: true },
  { path: '/user/wallet-link',  label: 'Wallet',   Icon: AccountBalanceWalletOutlined },
  { path: '/user/card',         label: 'Card',     Icon: CreditCardOutlined           },
  { path: '/user/transactions', label: 'History',  Icon: HistoryOutlined              },
  { path: '/user/settings',     label: 'Settings', Icon: SettingsOutlined             },
]

const BottomNav = () => {
  const location = useLocation()
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true

  const items = standalone
    ? NAV_ITEMS.map(item =>
        item.path === '/user/settings'
          ? { path: '/user/assets', label: 'Assets', Icon: PieChartOutlined }
          : item
      )
    : NAV_ITEMS

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path
    return location.pathname.startsWith(item.path)
  }

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
      background: 'rgba(13,13,24,0.97)',
      borderTop: '1px solid rgba(16,185,129,0.15)',
      backdropFilter: 'blur(20px)',
      display: 'flex', justifyContent: 'space-around', alignItems: 'center',
      padding: `8px 0 ${standalone ? 'max(20px, env(safe-area-inset-bottom))' : '12px'}`,
    }}>
      {items.map((item) => {
        const active = isActive(item)
        const to = item.path
        return (
          <Link
            key={item.path}
            to={to}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              textDecoration: 'none', flex: 1,
              color: active ? '#10b981' : 'rgba(255,255,255,0.35)',
              transition: 'color 0.2s',
            }}
          >
            <div style={{
              padding: active ? '5px 14px' : '5px',
              borderRadius: 20,
              background: active ? 'rgba(16,185,129,0.12)' : 'transparent',
              boxShadow: active ? '0 0 14px rgba(16,185,129,0.25)' : 'none',
              transition: 'all 0.2s',
            }}>
              <item.Icon style={{ fontSize: 20 }} />
            </div>
            <span style={{ fontSize: 10, fontWeight: active ? 700 : 400, letterSpacing: 0.4 }}>
              {item.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}

export default BottomNav
