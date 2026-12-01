import { useState } from 'react'
import Modal from '@mui/material/Modal'
import { CircularProgress } from '@mui/material'
import { CheckCircle, AccountBalanceWallet, AccountBalance } from '@mui/icons-material'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast, ToastContainer } from 'react-toastify'
import useAuth from '../../../hooks/useAuth'
import useFetch from '../../../hooks/useFetch'
import useAxiosPrivate from '../../../hooks/useAxiosPrivate'
import baseURL from '../../../shared/baseURL'

const inputClass = 'w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all'
const labelClass = 'block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300'

const AdminCreateDeposit = ({ open, handleClose, userId }) => {
  const { auth } = useAuth()
  const fetch = useFetch()
  const axiosPrivate = useAxiosPrivate()
  const queryClient = useQueryClient()

  const [paymentType, setPaymentType] = useState('crypto')
  const [selectedMethod, setSelectedMethod] = useState(null)
  const [amount, setAmount] = useState('')
  const [amountError, setAmountError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { data: methodsData, isLoading: methodsLoading } = useQuery(
    ['depositmethods'],
    async () => {
      const res = await fetch(`${baseURL}depositmethod`, auth.accessToken)
      return res.data
    },
    { staleTime: 10000, enabled: open }
  )

  const allMethods = methodsData?.depositMethods || []
  const displayMethods = paymentType === 'crypto'
    ? allMethods.filter(m => m.type !== 'wire' && m.type !== 'bank')
    : allMethods.filter(m => m.type === 'wire' || m.type === 'bank')

  const handleProofChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setProofFile(file)
    setProofPreview(URL.createObjectURL(file))
  }

  const reset = () => {
    setPaymentType('crypto')
    setSelectedMethod(null)
    setAmount('')
    setAmountError('')
  }

  const createDeposit = async () => {
    if (!selectedMethod) throw new Error('Select a deposit method')
    const amt = parseFloat(amount)
    if (!amount || isNaN(amt)) { setAmountError('Enter a valid amount'); throw new Error('Invalid amount') }
    if (amt < selectedMethod.minAmount) { setAmountError(`Min $${selectedMethod.minAmount}`); throw new Error() }
    if (amt > selectedMethod.maxAmount) { setAmountError(`Max $${selectedMethod.maxAmount}`); throw new Error() }
    setAmountError('')
    setIsLoading(true)

    try {
      await axiosPrivate.post(`${baseURL}deposit`, {
        amount,
        depositMethod: selectedMethod._id,
        user: userId,
      }, { headers: { Authorization: `Bearer ${auth?.accessToken}` } })
    } catch (err) {
      setIsLoading(false)
      throw err
    }
  }

  const { mutate } = useMutation(createDeposit, {
    onSuccess: () => {
      setIsLoading(false)
      queryClient.invalidateQueries('deposits')
      toast.success('Deposit created successfully')
      setTimeout(() => { reset(); handleClose() }, 2000)
    },
    onError: (err) => {
      setIsLoading(false)
      const msg = err?.response?.data?.error || err?.message
      if (msg) toast.error(msg)
    },
  })

  return (
    <Modal open={open} onClose={() => { reset(); handleClose() }}>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <ToastContainer />
        <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">

          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-emerald-50 dark:from-blue-900/20 dark:to-emerald-900/20 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Create Deposit for Client</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Admin-initiated deposit — status starts as Pending</p>
            </div>
            <button
              onClick={() => { reset(); handleClose() }}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-white/50 dark:hover:bg-gray-700/50"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div className="p-6 space-y-5">

            {/* Method type toggle */}
            <div>
              <p className={labelClass}>Payment type</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'crypto', label: 'Crypto', icon: <AccountBalanceWallet fontSize="small" /> },
                  { key: 'wire',   label: 'Wire / Bank', icon: <AccountBalance fontSize="small" /> },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => { setPaymentType(opt.key); setSelectedMethod(null) }}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-semibold transition-all ${
                      paymentType === opt.key
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-300'
                    }`}
                  >
                    {opt.icon} {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Method selection */}
            <div>
              <p className={labelClass}>Select method</p>
              {methodsLoading ? (
                <div className="flex justify-center py-4"><CircularProgress size={22} /></div>
              ) : displayMethods.length === 0 ? (
                <p className="text-sm text-center text-gray-400 py-3">No {paymentType} methods available</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {displayMethods.map((m) => (
                    <button
                      key={m._id}
                      type="button"
                      onClick={() => setSelectedMethod(m)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
                        selectedMethod?._id === m._id
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-xs font-bold text-blue-600 dark:text-blue-400 flex-shrink-0">
                        {m.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{m.name}</p>
                        <p className="text-xs text-gray-400">{m.network || m.type} · ${m.minAmount}–${m.maxAmount?.toLocaleString()}</p>
                      </div>
                      {selectedMethod?._id === m._id && <CheckCircle fontSize="small" className="text-blue-600 dark:text-blue-400" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Amount */}
            <div>
              <label className={labelClass}>Amount (USD)</label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setAmountError('') }}
                placeholder="e.g. 500"
                className={inputClass}
              />
              {amountError && <p className="mt-1 text-xs text-red-500">{amountError}</p>}
              {selectedMethod && (
                <p className="mt-1 text-xs text-gray-400">Min: ${selectedMethod.minAmount} · Max: ${selectedMethod.maxAmount?.toLocaleString()}</p>
              )}
            </div>

            {/* TxHash and proof fields removed */}

            {/* Summary */}
            {selectedMethod && amount && (
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl space-y-2 border border-gray-200 dark:border-gray-600">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-2">Deposit Summary</p>
                {[
                  { label: 'Method',   value: selectedMethod.name },
                  { label: 'Network',  value: selectedMethod.network || '—' },
                  { label: 'Amount',   value: `$${parseFloat(amount || 0).toFixed(2)} USD` },
                  { label: 'Status',   value: 'Pending (admin can approve)' },
                ].map((r, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">{r.label}</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{r.value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => { reset(); handleClose() }}
                className="flex-1 py-3 font-semibold border rounded-lg border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => mutate()}
                disabled={isLoading}
                className="flex-1 py-3 font-semibold text-white rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? <><CircularProgress size={16} style={{ color: 'white' }} /> Creating...</> : 'Create Deposit'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export default AdminCreateDeposit
