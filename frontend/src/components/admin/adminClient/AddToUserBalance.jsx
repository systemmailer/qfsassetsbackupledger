import { useForm } from 'react-hook-form'
import { CircularProgress } from '@mui/material'
import { toast } from 'react-toastify'
import { useMutation, useQueryClient } from 'react-query'
import useAxiosPrivate from '../../../hooks/useAxiosPrivate'

const AddToUserBalance = ({ open, handleClose, userId }) => {
  const axiosPrivate = useAxiosPrivate()
  const queryClient  = useQueryClient()

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { creditType: 'balance', amount: '', fixDeposit: '', fixDepositAmount: '' } })

  const creditType   = watch('creditType')
  const fixDeposit   = watch('fixDeposit')

  const creditMutation = useMutation(
    ({ creditType, amount }) => {
      const endpoint = creditType === 'bonus' ? `user/bonus/${userId}` : `user/fund/${userId}`
      return axiosPrivate.post(endpoint, { amount: Number(amount) })
    },
    {
      onSuccess: (_, vars) => {
        queryClient.invalidateQueries('client')
        toast.success(`${vars.creditType === 'bonus' ? 'Bonus' : 'Balance'} credited successfully`)
      },
      onError: err => toast.error(err?.response?.data?.error || 'Credit failed'),
    }
  )

  const fixMutation = useMutation(
    ({ fixDepositAmount }) => axiosPrivate.put(`user/fix-deposit/${userId}`, { amount: Number(fixDepositAmount) }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('client')
        toast.success('Total deposit balance updated')
      },
      onError: err => toast.error(err?.response?.data?.error || 'Fix failed'),
    }
  )

  const onSubmit = async (data) => {
    const ops = []
    if (data.amount) ops.push(creditMutation.mutateAsync(data))
    if (data.creditType === 'balance' && data.fixDeposit && data.fixDepositAmount)
      ops.push(fixMutation.mutateAsync(data))
    if (!ops.length) return toast.error('Enter at least one amount')
    await Promise.all(ops)
    reset()
    handleClose()
  }

  const isLoading = creditMutation.isLoading || fixMutation.isLoading

  if (!open) return null

  const inputCls = 'w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all'
  const labelCls = 'block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300'
  const errCls   = 'mt-1 text-xs text-red-500'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">

        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Credit Client</h3>
          <button onClick={() => { reset(); handleClose() }}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">

          {/* Credit type */}
          <div>
            <p className={labelCls}>Credit to</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'balance', label: 'Main Balance',  desc: 'Updates main balance + total deposited' },
                { key: 'bonus',   label: 'Bonus Balance', desc: 'Adds to bonus wallet only' },
              ].map(opt => (
                <label key={opt.key}
                  className={`flex flex-col gap-0.5 p-3 rounded-xl border cursor-pointer transition-all ${
                    creditType === opt.key
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                  }`}>
                  <input type="radio" value={opt.key} {...register('creditType')} className="sr-only" />
                  <span className={`text-sm font-semibold ${creditType === opt.key ? 'text-blue-700 dark:text-blue-300' : 'text-gray-800 dark:text-white'}`}>
                    {opt.label}
                  </span>
                  <span className="text-xs text-gray-400">{opt.desc}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className={labelCls}>Amount (USD)</label>
            <input type="number" min="0.01" step="0.01" placeholder="e.g. 500"
              {...register('amount', {
                validate: v => (!v && !watch('fixDepositAmount')) ? 'Enter at least one amount' : true,
                min: { value: 0.01, message: 'Must be greater than 0' },
              })}
              className={inputCls} />
            {errors.amount && <p className={errCls}>{errors.amount.message}</p>}
          </div>

          {/* Fix total deposit — only for balance credits */}
          {creditType === 'balance' && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" {...register('fixDeposit')}
                  className="w-4 h-4 rounded accent-amber-500" />
                <div>
                  <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Fix total deposit balance</p>
                  <p className="text-xs text-amber-600 dark:text-amber-500">Use this if a previous credit didn't update total deposited</p>
                </div>
              </label>
              {fixDeposit && (
                <div>
                  <label className="block mb-1.5 text-sm font-medium text-amber-700 dark:text-amber-400">
                    Amount to add to total deposited (USD)
                  </label>
                  <input type="number" min="0.01" step="0.01" placeholder="e.g. 500"
                    {...register('fixDepositAmount', {
                      required: fixDeposit ? 'Amount is required' : false,
                      min: { value: 0.01, message: 'Must be greater than 0' },
                    })}
                    className={inputCls} />
                  {errors.fixDepositAmount && <p className={errCls}>{errors.fixDepositAmount.message}</p>}
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => { reset(); handleClose() }}
              className="flex-1 py-3 font-semibold border rounded-lg border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm">
              Cancel
            </button>
            <button type="submit" disabled={isLoading}
              className="flex-1 py-3 font-semibold text-white rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm">
              {isLoading ? <><CircularProgress size={15} style={{ color: 'white' }} /> Processing…</> : 'Confirm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddToUserBalance
