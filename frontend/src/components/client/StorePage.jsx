import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast, ToastContainer } from 'react-toastify'
import {
  StorefrontOutlined,
  ShoppingCartOutlined,
  HistoryOutlined,
  AccessTimeOutlined,
  CheckOutlined,
  CloseOutlined,
  ArrowBackOutlined,
  ArrowForwardOutlined,
  WarningAmberOutlined,
} from '@mui/icons-material'
import { CircularProgress } from '@mui/material'
import useAxiosPrivate from '../../hooks/useAxiosPrivate'
import baseURL from '../../shared/baseURL'
import {
  PageShell,
  PageHeader,
  TabBar,
  CopyButton,
  StatusBadge,
  LoadingState,
  EmptyState,
  inputCls,
  labelCls,
  primaryBtnCls,
} from './shared/ClientPageUI'

function RefCodeBlock({ code }) {
  return (
    <div className="mt-3 rounded-xl bg-emerald-500/8 border border-emerald-500/20 p-3">
      <p className="text-[10px] font-bold text-emerald-400/75 uppercase tracking-widest mb-1.5">Order Reference</p>
      <div className="flex items-center gap-2">
        <p className="flex-1 font-mono text-sm font-black text-emerald-400 tracking-widest">{code}</p>
        <CopyButton text={code} small />
      </div>
    </div>
  )
}

function Steps({ step }) {
  const labels = ['Choose Payment', 'Send Payment', 'Confirm Order']
  return (
    <div className="flex items-center justify-between mb-6 px-1">
      {labels.map((label, i) => {
        const n = i + 1
        const active = step === n
        const done = step > n
        return (
          <React.Fragment key={n}>
            <div className="flex flex-col items-center gap-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                done
                  ? 'bg-emerald-500 text-white'
                  : active
                  ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-400'
                  : 'bg-white/10 text-white/30'
              }`}>
                {done ? '✓' : n}
              </div>
              <span className={`text-[10px] font-bold ${active || done ? 'text-emerald-400' : 'text-white/30'}`}>{label}</span>
            </div>
            {i < labels.length - 1 && (
              <div className={`flex-1 h-px mx-2 mb-4 ${step > n ? 'bg-emerald-500' : 'bg-white/10'}`} />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

function OrderModal({ product, onClose, onSuccess, axiosPrivate }) {
  const [step, setStep] = useState(1)
  const [methods, setMethods] = useState([])
  const [loadingMethods, setLoadingMethods] = useState(true)
  const [selectedMethod, setSelectedMethod] = useState(null)
  const [txHash, setTxHash] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    axiosPrivate.get(`${baseURL}depositmethod`)
      .then(res => setMethods(res.data?.depositMethods || []))
      .catch(() => toast.error('Failed to load payment methods'))
      .finally(() => setLoadingMethods(false))
  }, [])

  const submit = async () => {
    setSubmitting(true)
    try {
      await axiosPrivate.post(`${baseURL}store/orders`, {
        productId:     product._id,
        paymentMethod: 'crypto',
        methodName:    selectedMethod?.coinSymbol || selectedMethod?.name || '',
        depositId:     undefined,
      })
      toast.success('Order placed! Send payment to the address shown and use your ref code when contacting support.')
      onSuccess()
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Order failed')
    } finally { setSubmitting(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-[#0d0d18] border border-white/10 rounded-2xl p-6 relative max-h-[90vh] overflow-y-auto"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
          <CloseOutlined style={{ fontSize: 20 }} />
        </button>

        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/8">
          {product.image && <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded-xl border border-white/10 flex-shrink-0" />}
          <div>
            <p className="font-bold text-white text-sm">{product.name}</p>
            <p className="text-emerald-400 font-black">${product.price.toLocaleString('en-US')}</p>
          </div>
        </div>

        <Steps step={step} />

        {step === 1 && (
          <div className="space-y-3">
            <p className={labelCls}>Select a payment method</p>
            {loadingMethods ? (
              <LoadingState />
            ) : methods.length === 0 ? (
              <p className="text-sm text-white/40 text-center py-6">No payment methods available. Contact support.</p>
            ) : (
              methods.map(m => {
                const active = selectedMethod?._id === m._id
                return (
                  <button
                    key={m._id}
                    onClick={() => setSelectedMethod(m)}
                    className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all duration-200 ${
                      active
                        ? 'bg-emerald-500/10 border-emerald-500/40'
                        : 'bg-white/3 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/8 text-white'
                    }`}>
                      <span className="text-sm font-black">{m.name.slice(0, 1)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white">{m.name}</p>
                      <p className="text-xs text-white/40">{m.network && `${m.network} · `}Min ${m.minAmount} – Max ${m.maxAmount?.toLocaleString()}</p>
                    </div>
                    {active && <CheckOutlined style={{ fontSize: 16, color: '#10b981' }} />}
                  </button>
                )
              })
            )}
            <button disabled={!selectedMethod} onClick={() => setStep(2)} className={`${primaryBtnCls} mt-2`}>
              Continue <ArrowForwardOutlined style={{ fontSize: 16 }} />
            </button>
          </div>
        )}

        {step === 2 && selectedMethod && (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/8 border border-amber-500/20">
              <WarningAmberOutlined style={{ fontSize: 15, color: '#f59e0b', flexShrink: 0, marginTop: 1 }} />
              <p className="text-xs text-amber-200/80 leading-relaxed">
                Send exactly <span className="font-bold text-white">${product.price}</span> worth of{' '}
                <span className="font-bold text-white">{selectedMethod.coinSymbol || selectedMethod.name}</span> to the address below.
                Only send on the <span className="font-bold text-white">{selectedMethod.network || selectedMethod.name}</span> network.
              </p>
            </div>

            <div>
              <p className={labelCls}>Wallet Address</p>
              <div className="flex items-center gap-2 p-3 rounded-xl bg-white/5 border border-white/10">
                <p className="flex-1 font-mono text-xs text-white break-all">{selectedMethod.value}</p>
                <CopyButton text={selectedMethod.value} small />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-white/3 border border-white/8">
                <p className="text-[10px] text-white/40 mb-1">Network</p>
                <p className="text-sm font-bold text-white">{selectedMethod.network || '—'}</p>
              </div>
              <div className="p-3 rounded-xl bg-white/3 border border-white/8">
                <p className="text-[10px] text-white/40 mb-1">Amount to Send</p>
                <p className="text-sm font-bold text-emerald-400">${product.price}</p>
              </div>
            </div>

            {selectedMethod.description && (
              <p className="text-xs text-white/40 italic">{selectedMethod.description}</p>
            )}

            <div>
              <label className={labelCls}>Transaction Hash <span className="text-white/20 normal-case">(optional but recommended)</span></label>
              <input value={txHash} onChange={e => setTxHash(e.target.value)} className={inputCls} placeholder="Paste your TxID / hash here" />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)}
                className="flex-1 py-3 rounded-xl font-bold text-sm text-white/60 bg-white/5 border border-white/10 hover:bg-white/8 transition-all flex items-center justify-center gap-2">
                <ArrowBackOutlined style={{ fontSize: 16 }} /> Back
              </button>
              <button onClick={() => setStep(3)} className="flex-1 py-3 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-all flex items-center justify-center gap-2">
                I&apos;ve Sent It <ArrowForwardOutlined style={{ fontSize: 16 }} />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/3 border border-white/8 space-y-2.5">
              <p className="text-[10px] font-bold text-white/45 uppercase tracking-widest mb-3">Order Summary</p>
              {[
                { label: 'Product', val: product.name },
                { label: 'Price',   val: `$${product.price}` },
                { label: 'Method',  val: selectedMethod?.name },
                { label: 'Network', val: selectedMethod?.network || '—' },
                { label: 'TxHash',  val: txHash || '—' },
              ].map(r => (
                <div key={r.label} className="flex justify-between text-sm">
                  <span className="text-white/40">{r.label}</span>
                  <span className="font-semibold text-white truncate max-w-[200px] text-right font-mono text-xs">{r.val}</span>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-emerald-500/8 border border-emerald-500/20 text-xs text-emerald-300/85">
              After submitting, your order will be reviewed. You&apos;ll receive a reference code — keep it safe and use it when contacting support.
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)}
                className="flex-1 py-3 rounded-xl font-bold text-sm text-white/60 bg-white/5 border border-white/10 hover:bg-white/8 transition-all flex items-center justify-center gap-2">
                <ArrowBackOutlined style={{ fontSize: 16 }} /> Back
              </button>
              <button onClick={submit} disabled={submitting}
                className="flex-1 py-3 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                {submitting ? <><CircularProgress size={14} style={{ color: '#fff' }} /> Submitting…</> : 'Place Order'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default function StorePage() {
  const axiosPrivate = useAxiosPrivate()
  const [tab, setTab]           = useState('shop')
  const [products, setProducts] = useState([])
  const [orders, setOrders]     = useState([])
  const [fetching, setFetching] = useState(false)
  const [selected, setSelected] = useState(null)

  const fetchProducts = async () => {
    setFetching(true)
    try {
      const res = await axiosPrivate.get(`${baseURL}store`)
      setProducts(res.data?.products || [])
    } catch { /* silent */ }
    finally { setFetching(false) }
  }

  const fetchOrders = async () => {
    setFetching(true)
    try {
      const res = await axiosPrivate.get(`${baseURL}store/orders/mine`)
      setOrders(res.data?.orders || [])
    } catch { /* silent */ }
    finally { setFetching(false) }
  }

  useEffect(() => {
    if (tab === 'shop')   fetchProducts()
    if (tab === 'orders') fetchOrders()
  }, [tab])

  const handleOrderSuccess = () => {
    setSelected(null)
    setTab('orders')
    fetchOrders()
  }

  return (
    <PageShell maxWidth="max-w-5xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<StorefrontOutlined style={{ fontSize: 22 }} />}
        title="QFS Store"
        subtitle="Browse and order verified QFS products"
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'shop',   label: 'Shop',      icon: <ShoppingCartOutlined style={{ fontSize: 15 }} /> },
          { key: 'orders', label: 'My Orders', icon: <HistoryOutlined style={{ fontSize: 15 }} /> },
        ]}
      />

      <AnimatePresence mode="wait">
        {tab === 'shop' ? (
          <motion.div
            key="shop"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {fetching ? (
              <LoadingState />
            ) : products.length === 0 ? (
              <EmptyState
                icon={<StorefrontOutlined style={{ fontSize: 28 }} />}
                title="No products available"
                subtitle="Check back soon for new vault items."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((p, i) => (
                  <motion.div
                    key={p._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white/3 border border-white/8 rounded-2xl overflow-hidden hover:border-emerald-500/30 transition-all duration-200 group flex flex-col"
                  >
                    {p.image && (
                      <div className="h-44 overflow-hidden bg-black/20">
                        <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      </div>
                    )}
                    <div className="p-4 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-bold text-white text-sm">{p.name}</p>
                        <span className="text-xs font-black text-emerald-400 flex-shrink-0">${p.price.toLocaleString('en-US')}</span>
                      </div>
                      <p className="text-xs text-white/40 capitalize mb-3">{p.category}</p>
                      {p.description && (
                        <ul className="mb-4 space-y-1">
                          {p.description.split('\n').filter(Boolean).map((line, j) => (
                            <li key={j} className="flex items-start gap-1.5 text-xs text-white/55">
                              <span className="text-emerald-400 mt-0.5 flex-shrink-0">•</span>{line}
                            </li>
                          ))}
                        </ul>
                      )}
                      <button
                        onClick={() => setSelected(p)}
                        className="mt-auto w-full py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-all flex items-center justify-center gap-1.5"
                      >
                        <ShoppingCartOutlined style={{ fontSize: 14 }} /> Order Now
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="orders"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-2xl"
          >
            {fetching ? (
              <LoadingState />
            ) : orders.length === 0 ? (
              <EmptyState
                icon={<HistoryOutlined style={{ fontSize: 28 }} />}
                title="No orders yet"
                subtitle="Your placed store orders and reference codes will appear here."
              />
            ) : (
              <div className="space-y-3">
                {orders.map((o, i) => (
                  <motion.div
                    key={o._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white/3 border border-white/8 rounded-2xl p-4"
                  >
                    <div className="flex items-center gap-4">
                      {o.product?.image && (
                        <img src={o.product.image} alt={o.product.name} className="w-12 h-12 object-cover rounded-xl border border-white/10 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white">{o.product?.name}</p>
                        <p className="text-xs text-white/40 capitalize">{o.product?.category} · ${o.product?.price.toLocaleString('en-US')}</p>
                        <p className="text-xs text-white/30 capitalize mt-0.5">{o.methodName || o.paymentMethod}</p>
                        <div className="flex items-center gap-1.5 mt-1 text-[10px] text-white/30">
                          <AccessTimeOutlined style={{ fontSize: 11 }} />
                          {new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                      <StatusBadge status={o.status} />
                    </div>
                    <RefCodeBlock code={o.refCode} />
                    {o.adminNotes && (
                      <p className="mt-3 text-xs text-white/45 italic border-t border-white/5 pt-3">Note: {o.adminNotes}</p>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selected && (
          <OrderModal
            product={selected}
            onClose={() => setSelected(null)}
            onSuccess={handleOrderSuccess}
            axiosPrivate={axiosPrivate}
          />
        )}
      </AnimatePresence>
    </PageShell>
  )
}
