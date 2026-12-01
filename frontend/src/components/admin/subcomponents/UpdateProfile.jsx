import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import useAxiosPrivate from '../../../hooks/useAxiosPrivate'

export default function UpdateProfile({ open, handleClose, admin }) {
  const axiosPrivate = useAxiosPrivate()
  const queryClient  = useQueryClient()

  const { register, handleSubmit, formState: { errors } } = useForm({
    values: {
      firstname: admin?.firstname || '',
      lastname:  admin?.lastname  || '',
      username:  admin?.username  || '',
      email:     admin?.email     || '',
      phone:     admin?.phone     || '',
    },
  })

  const mutation = useMutation(
    data => axiosPrivate.put('admin', { id: admin?._id, ...data }),
    {
      onSuccess: () => {
        toast.success('Profile updated successfully')
        queryClient.invalidateQueries(['admin'])
        handleClose()
      },
      onError: err => toast.error(err.response?.data?.error || 'Update failed'),
    }
  )

  if (!open) return null

  const inputCls = 'w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:border-blue-500 transition-colors'
  const labelCls = 'block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1'
  const errCls   = 'mt-1 text-xs text-red-500'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">Update Profile</h2>
          <button onClick={handleClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>First Name</label>
              <input {...register('firstname', { required: 'Required' })} className={inputCls} />
              {errors.firstname && <p className={errCls}>{errors.firstname.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Last Name</label>
              <input {...register('lastname', { required: 'Required' })} className={inputCls} />
              {errors.lastname && <p className={errCls}>{errors.lastname.message}</p>}
            </div>
          </div>

          <div>
            <label className={labelCls}>Username</label>
            <input {...register('username', { required: 'Required' })} className={inputCls} />
            {errors.username && <p className={errCls}>{errors.username.message}</p>}
          </div>

          <div>
            <label className={labelCls}>Email</label>
            <input type="email" {...register('email', { required: 'Required' })} className={inputCls} />
            {errors.email && <p className={errCls}>{errors.email.message}</p>}
          </div>

          <div>
            <label className={labelCls}>Phone</label>
            <input {...register('phone', { required: 'Required' })} className={inputCls} />
            {errors.phone && <p className={errCls}>{errors.phone.message}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleClose}
              className="flex-1 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={mutation.isLoading}
              className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm disabled:opacity-50 transition-colors">
              {mutation.isLoading ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
