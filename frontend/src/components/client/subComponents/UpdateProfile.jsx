import React, { useState, useEffect } from 'react'
import useAuth from "../../../hooks/useAuth";
import baseURL from '../../../shared/baseURL';
import Modal from '@mui/material/Modal';
import { useForm } from "react-hook-form";
import { ToastContainer, toast } from "react-toastify";
import { useQueryClient, useMutation } from "react-query";
import { useNavigate } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import useUpdate from '../../../hooks/useUpdate';
import countries from '../../utils/countries'

const inputCls = "w-full px-3 py-2.5 bg-white/5 border border-white/10 text-white text-sm rounded-xl outline-none focus:border-emerald-500/50 transition-colors placeholder-white/20"
const labelCls = "block mb-1.5 text-xs font-semibold text-white/50"
const errorCls = "text-red-400 text-xs mt-1"

const UpdateProfile = ({ open, handleClose, client }) => {
  const queryClient = useQueryClient();
  const update = useUpdate();
  const { auth } = useAuth();
  const url = `${baseURL}client`;
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({ mode: "all" });

  useEffect(() => {
    if (client) {
      Object.entries(client).forEach(([key, value]) => setValue(key, value));
    }
  }, [client, setValue]);

  const updateClient = async (data) => {
    setIsLoading(true)
    if (!auth?.accessToken) { navigate('/'); return; }
    const formData = new FormData();
    for (const key in data) formData.append(key, data[key]);
    try {
      await update(url, formData, auth.accessToken);
      setTimeout(() => handleClose(), 3000);
    } catch (err) {
      setIsLoading(false)
      toast.error(err.response?.data?.error || err.message)
    }
  };

  const { mutate } = useMutation(updateClient, {
    onSuccess: () => {
      setIsLoading(false)
      queryClient.invalidateQueries('client')
      toast.success('Profile updated successfully')
    }
  })

  return (
    <Modal open={open} onClose={handleClose}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <ToastContainer theme="dark" />
        <div className="bg-[#0d0d18] border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden max-h-[90vh] overflow-y-auto">

          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
            <p className="text-sm font-bold text-white">Update Profile</p>
            <button onClick={handleClose}
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <div className="p-5">
            <form onSubmit={handleSubmit((d) => mutate(d))} className="space-y-4">

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>First Name</label>
                  <input type="text" {...register("firstname", { required: "Required" })} className={inputCls} placeholder="First name" />
                  {errors.firstname && <p className={errorCls}>{errors.firstname.message}</p>}
                </div>
                <div>
                  <label className={labelCls}>Last Name</label>
                  <input type="text" {...register("lastname", { required: "Required" })} className={inputCls} placeholder="Last name" />
                  {errors.lastname && <p className={errorCls}>{errors.lastname.message}</p>}
                </div>
              </div>

              <div>
                <label className={labelCls}>Username</label>
                <input type="text" {...register("username", { required: "Required" })} className={inputCls} placeholder="Username" />
                {errors.username && <p className={errorCls}>{errors.username.message}</p>}
              </div>

              <div>
                <label className={labelCls}>Email</label>
                <input type="email" {...register("email", { required: "Required", pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email" } })} className={inputCls} placeholder="Email address" />
                {errors.email && <p className={errorCls}>{errors.email.message}</p>}
              </div>

              <div>
                <label className={labelCls}>Phone</label>
                <input type="text" {...register("phone", { required: "Required" })} className={inputCls} placeholder="Phone number" />
                {errors.phone && <p className={errorCls}>{errors.phone.message}</p>}
              </div>

              <div>
                <label className={labelCls}>Country</label>
                <select {...register("country", { required: "Required" })} defaultValue=""
                  className="w-full px-3 py-2.5 bg-white/5 border border-white/10 text-white text-sm rounded-xl outline-none focus:border-emerald-500/50 transition-colors">
                  <option value="" disabled className="bg-[#0d0d18]">-- Select Country --</option>
                  {countries.map((c, i) => <option key={i} value={c.name} className="bg-[#0d0d18]">{c.name}</option>)}
                </select>
                {errors.country && <p className={errorCls}>{errors.country.message}</p>}
              </div>

              <div>
                <label className={labelCls}>Address</label>
                <input type="text" {...register("address", { required: "Required" })} className={inputCls} placeholder="Residential address" />
                {errors.address && <p className={errorCls}>{errors.address.message}</p>}
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={handleClose}
                  className="flex-1 py-2.5 text-white/50 bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl text-sm font-medium transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={isLoading}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {isLoading ? <><CircularProgress size={14} style={{ color: 'white' }} /> Saving...</> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export default UpdateProfile
