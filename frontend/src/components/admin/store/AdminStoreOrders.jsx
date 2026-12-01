import React, { useState } from 'react'
import { useQuery, useQueryClient } from 'react-query'
import { CircularProgress, Pagination } from '@mui/material'
import { StorefrontOutlined, Visibility } from '@mui/icons-material'
import useFetch from '../../../hooks/useFetch'
import useAxiosPrivate from '../../../hooks/useAxiosPrivate'
import useAuth from '../../../hooks/useAuth'
import baseURL from '../../../shared/baseURL'
import { toast, ToastContainer } from 'react-toastify'

const STATUS_OPTS = ['pending', 'completed', 'declined']
const statusCls = {
  pending:   'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
  completed: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
  declined:  'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
}

function ReviewModal({ order, onClose, onSave }) {
  const [status, setStatus] = useState(order.status)
  const [notes, setNotes]   = useState(order.adminNotes || '')
  const [loading, setLoading] = useState(false)
  const axiosPrivate = useAxiosPrivate()

  const save = async () => {
    setLoading(true)
    try {
      await axiosPrivate.put(`${baseURL}store/orders/${order._id}/status`, { status, adminNotes: notes })
      toast.success('Order updated')
      onSave()
      onClose()
    } catch { toast.error('Update failed') }
    finally { setLoading(false) }
  }

  const inputCls = 'w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-md p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Review Order</h3>

        <div className="space-y-3 mb-4">
          {[
            { label: 'Customer',  val: `${order.user?.firstname || ''} ${order.user?.lastname || ''}`.trim() || '—' },
            { label: 'Email',     val: order.user?.email || '—' },
            { label: 'Product',   val: order.product?.name || '—' },
            { label: 'Price',     val: `$${order.product?.price}` },
            { label: 'Method',    val: order.methodName || order.paymentMethod },
            { label: 'Ref Code',  val: order.refCode },
          ].map(f => (
            <div key={f.label} className="flex justify-between text-sm p-2.5 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <span className="text-gray-500 dark:text-gray-400">{f.label}</span>
              <span className="font-semibold text-gray-900 dark:text-white text-right max-w-[220px] truncate">{f.val}</span>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)} className={inputCls}>
              {STATUS_OPTS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">Admin Notes</label>
            <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} className={`${inputCls} resize-none`} placeholder="Optional notes to client…" />
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
          <button onClick={save} disabled={loading} className="flex-1 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {loading && <CircularProgress size={14} style={{ color: '#fff' }} />} Save
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminStoreOrders() {
  const fetch = useFetch()
  const { auth } = useAuth()
  const queryClient = useQueryClient()
  const [page, setPage]       = useState(1)
  const [filter, setFilter]   = useState('all')
  const [selected, setSelected] = useState(null)

  const { data, isLoading } = useQuery(
    ['admin-store-orders', page],
    async () => (await fetch(`${baseURL}store/orders/all?page=${page}&limit=20`, auth.accessToken)).data,
    { keepPreviousData: true, staleTime: 10000, refetchOnMount: 'always', enabled: !!auth.accessToken }
  )

  const orders  = data?.orders || []
  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  return (
    <div className="w-full">
      <ToastContainer />

      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Store Orders</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Review and manage customer store orders</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total',     val: data?.counts?.total     ?? orders.length },
          { label: 'Pending',   val: data?.counts?.pending   ?? orders.filter(o => o.status === 'pending').length },
          { label: 'Completed', val: data?.counts?.completed ?? orders.filter(o => o.status === 'completed').length },
          { label: 'Declined',  val: data?.counts?.declined  ?? orders.filter(o => o.status === 'declined').length },
        ].map(s => (
          <div key={s.label} className="p-5 card">
            <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['all', ...STATUS_OPTS].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="card p-6">
        {isLoading ? (
          <div className="flex justify-center py-16"><CircularProgress /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[800px]">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  {['Customer', 'Product', 'Price', 'Method', 'Ref Code', 'Status', 'Date', 'Action'].map(h => (
                    <th key={h} className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    <StorefrontOutlined style={{ fontSize: 32, marginBottom: 8, display: 'block', margin: '0 auto 8px' }} />
                    No orders found
                  </td></tr>
                ) : filtered.map(o => (
                  <tr key={o._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-4 py-4">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {`${o.user?.firstname || ''} ${o.user?.lastname || ''}`.trim() || '—'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{o.user?.email}</p>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700 dark:text-gray-300">{o.product?.name || '—'}</td>
                    <td className="px-4 py-4 text-sm font-bold text-gray-900 dark:text-white">${o.product?.price}</td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400 capitalize">{o.methodName || o.paymentMethod}</td>
                    <td className="px-4 py-4 font-mono text-xs text-gray-700 dark:text-gray-300">{o.refCode}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${statusCls[o.status] || statusCls.pending}`}>{o.status}</span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-4">
                      <button onClick={() => setSelected(o)}
                        className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 rounded-lg transition-colors">
                        <Visibility style={{ fontSize: 13 }} /> Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data?.totalPage > 1 && (
          <div className="flex justify-center mt-6">
            <Pagination count={data.totalPage} page={page} onChange={(_, v) => setPage(v)} color="primary" />
          </div>
        )}
      </div>

      {selected && (
        <ReviewModal
          order={selected}
          onClose={() => setSelected(null)}
          onSave={() => queryClient.invalidateQueries(['admin-store-orders'])}
        />
      )}
    </div>
  )
}
