import {
  ArrowDownwardOutlined,
  ArrowUpwardOutlined,
  ShoppingCartOutlined,
  SwapHorizOutlined,
  SavingsOutlined,
  TrendingUpOutlined,
  LocalHospitalOutlined,
  AccountBalanceOutlined,
  SupportAgentOutlined,
  StorefrontOutlined,
  CardGiftcardOutlined,
  ReplayOutlined,
  LinkOutlined,
  BoltOutlined,
  EmojiEventsOutlined,
} from '@mui/icons-material'

export const FAVORITE_STORAGE_KEY = 'qfs_favorite_actions'
export const DEFAULT_FAVORITE_IDS = ['deposit', 'withdraw', 'swap', 'invest']

export const ALL_QUICK_ACTIONS = [
  { id: 'deposit',    label: 'Deposit',    Icon: ArrowDownwardOutlined,  path: '/user/deposit',        category: 'Funds' },
  { id: 'withdraw',   label: 'Withdraw',   Icon: ArrowUpwardOutlined,    path: null,                   category: 'Funds' },
  { id: 'buy',        label: 'Buy',        Icon: ShoppingCartOutlined,   path: '/user/deposit',        category: 'Funds' },
  { id: 'swap',       label: 'Swap',       Icon: SwapHorizOutlined,      path: '/user/exchange',       category: 'Trading & Crypto' },
  { id: 'invest',     label: 'Invest',     Icon: TrendingUpOutlined,     path: '/user/investmentplan', category: 'Trading & Crypto' },
  { id: 'trb',        label: 'TRB',        Icon: BoltOutlined,           path: '/user/trb',            category: 'Trading & Crypto' },
  { id: '401k',       label: '401k',       Icon: SavingsOutlined,        path: '/user/401k',           category: 'Wealth & Vault' },
  { id: 'reward',     label: 'Reward',     Icon: EmojiEventsOutlined,    path: '/user/vault',          category: 'Wealth & Vault' },
  { id: 'medbed',     label: 'MedBed',     Icon: LocalHospitalOutlined,  path: '/user/medbed',         category: 'Services' },
  { id: 'qfs-agency', label: 'QFS Agency', Icon: AccountBalanceOutlined, path: '/user/qfs-agency',     category: 'Services' },
  { id: 'support',    label: 'Support',    Icon: SupportAgentOutlined,   path: '/user/support',        category: 'Services' },
  { id: 'store',      label: 'Store',      Icon: StorefrontOutlined,     path: '/user/store',          category: 'Services' },
  { id: 'gift-card',  label: 'Gift Card',  Icon: CardGiftcardOutlined,   path: '/user/gift-card',      category: 'Services' },
  { id: 'refund',     label: 'Refund',     Icon: ReplayOutlined,         path: '/user/refund',         category: 'Services' },
  { id: 'multilink',  label: 'Multi-Link', Icon: LinkOutlined,           path: '/user/multilink',      category: 'Wallet & Linking' },
]

const VALID_IDS = new Set(ALL_QUICK_ACTIONS.map(a => a.id))

/** Returns the 4 persisted favorite action IDs, falling back to DEFAULT_FAVORITE_IDS. */
export function getFavoriteActionIds() {
  try {
    const raw = localStorage.getItem(FAVORITE_STORAGE_KEY)
    if (!raw) return DEFAULT_FAVORITE_IDS
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return DEFAULT_FAVORITE_IDS
    const filtered = parsed.filter((id, idx) => VALID_IDS.has(id) && parsed.indexOf(id) === idx)
    return filtered.length === 4 ? filtered : DEFAULT_FAVORITE_IDS
  } catch {
    return DEFAULT_FAVORITE_IDS
  }
}

/** Saves 4 favorite action IDs to localStorage. */
export function saveFavoriteActionIds(ids) {
  const clean = ids.filter((id, idx) => VALID_IDS.has(id) && ids.indexOf(id) === idx).slice(0, 4)
  localStorage.setItem(FAVORITE_STORAGE_KEY, JSON.stringify(clean))
  return clean
}

/** Resolves the 4 favorite action objects in saved order. */
export function getFavoriteActions() {
  const ids = getFavoriteActionIds()
  return ids.map(id => ALL_QUICK_ACTIONS.find(a => a.id === id)).filter(Boolean)
}
