// import React, { useState, useEffect } from 'react'
// import {
//   WifiOffOutlined,
//   AccountBalanceWalletOutlined,
//   VpnKeyOutlined,
//   LockOutlined,
//   ChevronRightOutlined,
//   CloseOutlined,
//   WarningAmberOutlined,
//   RefreshOutlined,
// } from '@mui/icons-material'

// // ── shared glass style ────────────────────────────────────────────────────────
// const glass = {
//   background: 'rgba(255,255,255,0.03)',
//   border: '1px solid rgba(255,255,255,0.08)',
//   backdropFilter: 'blur(12px)',
//   borderRadius: 16,
// }

// // ── wallet options shown on the page ─────────────────────────────────────────
// const WALLETS = [
//   {
//     id: 'metamask',
//     name: 'MetaMask',
//     desc: 'Connect using browser wallet',
//     color: '#f6851b',
//     letter: 'M',
//   },
//   {
//     id: 'trustwallet',
//     name: 'Trust Wallet',
//     desc: 'Mobile & desktop wallet',
//     color: '#3375bb',
//     letter: 'T',
//   },
//   {
//     id: 'walletconnect',
//     name: 'WalletConnect',
//     desc: 'Scan with any wallet app',
//     color: '#3b99fc',
//     letter: 'W',
//   },
//   {
//     id: 'coinbase',
//     name: 'Coinbase Wallet',
//     desc: 'Connect via Coinbase',
//     color: '#0052ff',
//     letter: 'C',
//   },
//   {
//     id: 'ledger',
//     name: 'Ledger',
//     desc: 'Hardware wallet connection',
//     color: '#00f5ff',
//     letter: 'L',
//   },
//   {
//     id: 'phantom',
//     name: 'Phantom',
//     desc: 'Solana & multi-chain wallet',
//     color: '#ab9ff2',
//     letter: 'P',
//   },
// ]

// const TABS = ['Recovery Phase', 'Keystore', 'Private Key']

// // ── drawer tab content ────────────────────────────────────────────────────────
// const TabContent = ({ tab, walletName }) => {
//   const [value, setValue] = useState('')
//   const [keystoreJson, setKeystoreJson] = useState('')
//   const [keystorePass, setKeystorePass] = useState('')

//   const inputStyle = {
//     width: '100%', background: 'rgba(255,255,255,0.05)',
//     border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10,
//     padding: '12px 14px', color: '#f9fafb', fontSize: 13,
//     outline: 'none', resize: 'none', fontFamily: 'inherit',
//     transition: 'border-color 0.2s',
//   }

//   const labelStyle = { fontSize: 11, color: '#9ca3af', letterSpacing: 0.5, marginBottom: 6, display: 'block' }

//   if (tab === 'Recovery Phase') return (
//     <div>
//       <div style={{ ...glass, padding: '12px 14px', marginBottom: 16, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
//         <WarningAmberOutlined style={{ fontSize: 16, color: '#f59e0b', flexShrink: 0, marginTop: 1 }} />
//         <p style={{ fontSize: 12, color: '#9ca3af', lineHeight: 1.6 }}>
//           Enter your 12 or 24-word recovery phrase separated by spaces. Never share this with anyone.
//         </p>
//       </div>
//       <label style={labelStyle}>Recovery / Seed Phrase</label>
//       <textarea
//         rows={4}
//         value={value}
//         onChange={e => setValue(e.target.value)}
//         placeholder="word1 word2 word3 word4 word5 word6 word7 word8 word9 word10 word11 word12"
//         style={{ ...inputStyle }}
//         onFocus={e => e.target.style.borderColor = 'rgba(0,245,255,0.4)'}
//         onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
//       />
//       <ConnectBtn label="Connect with Phrase" disabled={!value.trim()} />
//     </div>
//   )

//   if (tab === 'Keystore') return (
//     <div>
//       <div style={{ ...glass, padding: '12px 14px', marginBottom: 16, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
//         <WarningAmberOutlined style={{ fontSize: 16, color: '#f59e0b', flexShrink: 0, marginTop: 1 }} />
//         <p style={{ fontSize: 12, color: '#9ca3af', lineHeight: 1.6 }}>
//           Upload or paste your encrypted keystore JSON file and enter the password used to encrypt it.
//         </p>
//       </div>
//       <label style={labelStyle}>Keystore JSON</label>
//       <textarea
//         rows={4}
//         value={keystoreJson}
//         onChange={e => setKeystoreJson(e.target.value)}
//         placeholder='{"version":3,"id":"...","address":"...","crypto":{...}}'
//         style={{ ...inputStyle, marginBottom: 14 }}
//         onFocus={e => e.target.style.borderColor = 'rgba(0,245,255,0.4)'}
//         onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
//       />
//       <label style={labelStyle}>Keystore Password</label>
//       <input
//         type="password"
//         value={keystorePass}
//         onChange={e => setKeystorePass(e.target.value)}
//         placeholder="Enter keystore password"
//         style={{ ...inputStyle }}
//         onFocus={e => e.target.style.borderColor = 'rgba(0,245,255,0.4)'}
//         onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
//       />
//       <ConnectBtn label="Unlock Keystore" disabled={!keystoreJson.trim() || !keystorePass.trim()} />
//     </div>
//   )

//   if (tab === 'Private Key') return (
//     <div>
//       <div style={{ ...glass, padding: '12px 14px', marginBottom: 16, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
//         <WarningAmberOutlined style={{ fontSize: 16, color: '#ef4444', flexShrink: 0, marginTop: 1 }} />
//         <p style={{ fontSize: 12, color: '#9ca3af', lineHeight: 1.6 }}>
//           Your private key grants full access to your wallet. Only enter it on trusted, secure devices.
//         </p>
//       </div>
//       <label style={labelStyle}>Private Key (hex)</label>
//       <input
//         type="password"
//         value={value}
//         onChange={e => setValue(e.target.value)}
//         placeholder="0x4c0883a69102937d6231471b5dbb6e538eba2ef8..."
//         style={{ ...inputStyle, fontFamily: 'monospace' }}
//         onFocus={e => e.target.style.borderColor = 'rgba(239,68,68,0.5)'}
//         onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
//       />
//       <ConnectBtn label="Import Private Key" disabled={!value.trim()} danger />
//     </div>
//   )

//   return null
// }

// const ConnectBtn = ({ label, disabled, danger }) => (
//   <button
//     disabled={disabled}
//     style={{
//       width: '100%', marginTop: 16, padding: '13px',
//       borderRadius: 12, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
//       background: disabled
//         ? 'rgba(255,255,255,0.05)'
//         : danger
//           ? 'linear-gradient(135deg,#ef4444,#b91c1c)'
//           : 'linear-gradient(135deg,#00f5ff22,#3b82f622)',
//       border: disabled ? '1px solid rgba(255,255,255,0.06)' : danger ? 'none' : '1px solid rgba(0,245,255,0.3)',
//       color: disabled ? '#4b5563' : danger ? '#fff' : '#00f5ff',
//       fontWeight: 700, fontSize: 13, letterSpacing: 0.5,
//       boxShadow: disabled ? 'none' : danger ? '0 4px 20px rgba(239,68,68,0.3)' : '0 0 20px rgba(0,245,255,0.15)',
//       transition: 'all 0.2s',
//     }}
//   >
//     {label}
//   </button>
// )

// // ── bottom drawer ─────────────────────────────────────────────────────────────
// const Drawer = ({ wallet, onClose }) => {
//   const [activeTab, setActiveTab] = useState(0)
//   const [visible, setVisible] = useState(false)

//   useEffect(() => {
//     requestAnimationFrame(() => setVisible(true))
//   }, [])

//   const handleClose = () => {
//     setVisible(false)
//     setTimeout(onClose, 280)
//   }

//   const tabIcons = [
//     <RefreshOutlined style={{ fontSize: 15 }} />,
//     <LockOutlined style={{ fontSize: 15 }} />,
//     <VpnKeyOutlined style={{ fontSize: 15 }} />,
//   ]

//   return (
//     <>
//       {/* Backdrop */}
//       <div
//         onClick={handleClose}
//         style={{
//           position: 'fixed', inset: 0, zIndex: 100,
//           background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
//           opacity: visible ? 1 : 0, transition: 'opacity 0.28s',
//         }}
//       />

//       {/* Drawer panel */}
//       <div style={{
//         position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 101,
//         background: '#0d0d1a',
//         border: '1px solid rgba(0,245,255,0.12)',
//         borderRadius: '20px 20px 0 0',
//         padding: '0 0 max(24px, env(safe-area-inset-bottom))',
//         boxShadow: '0 -8px 40px rgba(0,245,255,0.08)',
//         transform: visible ? 'translateY(0)' : 'translateY(100%)',
//         transition: 'transform 0.28s cubic-bezier(0.32,0.72,0,1)',
//         maxHeight: '85vh', overflowY: 'auto',
//       }}>
//         {/* Handle */}
//         <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 4px' }}>
//           <div style={{ width: 40, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.15)' }} />
//         </div>

//         {/* Header */}
//         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 20px 16px' }}>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
//             <div style={{
//               width: 36, height: 36, borderRadius: 10,
//               background: `${wallet.color}22`, border: `1.5px solid ${wallet.color}55`,
//               display: 'flex', alignItems: 'center', justifyContent: 'center',
//               fontSize: 14, fontWeight: 800, color: wallet.color,
//             }}>{wallet.letter}</div>
//             <div>
//               <div style={{ fontSize: 14, fontWeight: 700, color: '#f9fafb' }}>{wallet.name}</div>
//               <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
//                 <WifiOffOutlined style={{ fontSize: 11, color: '#ef4444' }} />
//                 <span style={{ fontSize: 10, color: '#ef4444' }}>Connection Timeout</span>
//               </div>
//             </div>
//           </div>
//           <button onClick={handleClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 4 }}>
//             <CloseOutlined style={{ fontSize: 20 }} />
//           </button>
//         </div>

//         {/* Timeout notice */}
//         <div style={{ margin: '0 20px 20px', ...glass, padding: '14px 16px', borderColor: 'rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.05)' }}>
//           <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
//             <WifiOffOutlined style={{ fontSize: 16, color: '#ef4444', flexShrink: 0, marginTop: 1 }} />
//             <div>
//               <div style={{ fontSize: 12, fontWeight: 700, color: '#fca5a5', marginBottom: 3 }}>Automated sync failed</div>
//               <div style={{ fontSize: 11, color: '#9ca3af', lineHeight: 1.6 }}>
//                 Please use manual verification to connect your wallet.
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Tabs */}
//         <div style={{ display: 'flex', margin: '0 20px 20px', gap: 6, background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 4 }}>
//           {TABS.map((t, i) => (
//             <button
//               key={t}
//               onClick={() => setActiveTab(i)}
//               style={{
//                 flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
//                 padding: '9px 6px', borderRadius: 9, border: 'none', cursor: 'pointer',
//                 background: activeTab === i ? 'rgba(0,245,255,0.12)' : 'transparent',
//                 color: activeTab === i ? '#00f5ff' : '#6b7280',
//                 fontSize: 11, fontWeight: activeTab === i ? 700 : 500,
//                 borderBottom: activeTab === i ? '2px solid #00f5ff' : '2px solid transparent',
//                 transition: 'all 0.2s',
//               }}
//             >
//               {tabIcons[i]}
//               <span style={{ whiteSpace: 'nowrap' }}>{t}</span>
//             </button>
//           ))}
//         </div>

//         {/* Tab content */}
//         <div style={{ padding: '0 20px' }}>
//           <TabContent tab={TABS[activeTab]} walletName={wallet.name} />
//         </div>
//       </div>
//     </>
//   )
// }

// // ── main page ─────────────────────────────────────────────────────────────────
// const Balance = () => {
//   const [selected, setSelected] = useState(null)

//   return (
//     <div style={{ background: '#0a0a0f', minHeight: '100vh', color: '#f9fafb', fontFamily: "'Inter', sans-serif", padding: '28px 20px 24px' }}>

//       {/* Page header */}
//       <div style={{ marginBottom: 28 }}>
//         <div style={{ fontSize: 10, letterSpacing: 3, color: '#6b7280', marginBottom: 8, textTransform: 'uppercase' }}>
//           Web3 QFS Asset Backup
//         </div>
//         <div style={{ fontSize: 26, fontWeight: 800, color: '#f9fafb', letterSpacing: -0.5 }}>
//           Connect Wallet
//         </div>
//         <div style={{ fontSize: 13, color: '#6b7280', marginTop: 6 }}>
//           Select a wallet to link your assets to the QFS network
//         </div>
//       </div>

//       {/* Status banner */}
//       <div style={{ ...glass, padding: '14px 18px', marginBottom: 24, borderColor: 'rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.04)', display: 'flex', alignItems: 'center', gap: 12 }}>
//         <WifiOffOutlined style={{ fontSize: 18, color: '#ef4444', flexShrink: 0 }} />
//         <div>
//           <div style={{ fontSize: 12, fontWeight: 700, color: '#fca5a5' }}>Connection Timeout</div>
//           <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Automated sync failed. Please use manual verification.</div>
//         </div>
//       </div>

//       {/* Wallet grid */}
//       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
//         {WALLETS.map(w => (
//           <WalletCard key={w.id} wallet={w} onSelect={() => setSelected(w)} />
//         ))}
//       </div>

//       {/* Drawer */}
//       {selected && <Drawer wallet={selected} onClose={() => setSelected(null)} />}

//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
//         * { box-sizing: border-box; }
//         ::-webkit-scrollbar { display: none; }
//         input::placeholder, textarea::placeholder { color: #4b5563; }
//       `}</style>
//     </div>
//   )
// }

// const WalletCard = ({ wallet, onSelect }) => {
//   const [hov, setHov] = useState(false)
//   return (
//     <button
//       onClick={onSelect}
//       onMouseEnter={() => setHov(true)}
//       onMouseLeave={() => setHov(false)}
//       style={{
//         ...glass,
//         width: '100%', textAlign: 'left', cursor: 'pointer',
//         padding: '18px 20px',
//         display: 'flex', alignItems: 'center', gap: 16,
//         background: hov ? `${wallet.color}0d` : 'rgba(255,255,255,0.03)',
//         borderColor: hov ? `${wallet.color}40` : 'rgba(255,255,255,0.08)',
//         boxShadow: hov ? `0 0 24px ${wallet.color}18` : 'none',
//         transform: hov ? 'translateY(-2px)' : 'translateY(0)',
//         transition: 'all 0.2s ease',
//       }}
//     >
//       {/* Avatar */}
//       <div style={{
//         width: 48, height: 48, borderRadius: 14, flexShrink: 0,
//         background: `${wallet.color}20`, border: `1.5px solid ${wallet.color}50`,
//         display: 'flex', alignItems: 'center', justifyContent: 'center',
//         fontSize: 18, fontWeight: 800, color: wallet.color,
//       }}>{wallet.letter}</div>

//       {/* Info */}
//       <div style={{ flex: 1, minWidth: 0 }}>
//         <div style={{ fontSize: 14, fontWeight: 700, color: '#f9fafb', marginBottom: 3 }}>{wallet.name}</div>
//         <div style={{ fontSize: 12, color: '#6b7280' }}>{wallet.desc}</div>
//       </div>

//       <ChevronRightOutlined style={{ fontSize: 18, color: hov ? wallet.color : '#4b5563', transition: 'color 0.2s', flexShrink: 0 }} />
//     </button>
//   )
// }

// export default Balance
