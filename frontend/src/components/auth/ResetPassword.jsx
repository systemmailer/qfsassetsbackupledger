import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import usePost from '../../hooks/usePost';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import baseURL from '../../shared/baseURL';
import { Visibility, VisibilityOff, LockOutlined, ArrowBackOutlined } from '@mui/icons-material';

const inputCls = 'w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/25 focus:outline-none focus:border-emerald-500/50 focus:bg-white/8 transition-colors duration-200';
const labelCls = 'block mb-1.5 text-xs font-semibold text-white/50 uppercase tracking-wider';

const ResetPassword = () => {
  const post = usePost();
  const url = `${baseURL}user/resetpswd`;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm();

  const onSubmit = async (data) => {
    try {
      await post(url, { ...data, token });
      toast.success('Password reset successful! Redirecting…');
      reset();
      setTimeout(() => navigate('/auth/user/login'), 2000);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to reset password');
    }
  };

  return (
    <div className="relative min-h-screen bg-qfs-bg flex flex-col items-center justify-center overflow-hidden px-4">
      <ToastContainer theme="dark" />

      {/* Background */}
      <div className="absolute inset-0 quantum-grid opacity-30 pointer-events-none" />
      <div className="absolute top-[-10%] left-[-5%] w-[400px] h-[400px] bg-emerald-500/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[350px] h-[350px] bg-qfs-cyan/8 rounded-full blur-[100px] pointer-events-none" />

      {/* Logo */}
      <div className="relative z-10 mb-8 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10">
          <img src="/qfslogo.png" alt="QFS Assets Backup Ledger" className="size-full object-contain" />
        </div>
        <div>
          <p className="text-sm font-black text-white">QFS Assets Backup Ledger</p>
          <p className="text-[10px] text-white/30 font-mono">Web3 Asset Backup</p>
        </div>
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-md glass-card rounded-3xl border border-white/10 p-8 shadow-[0_0_60px_rgba(0,0,0,0.5)]">
        <div className="text-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-qfs-cyan flex items-center justify-center mx-auto mb-4">
            <LockOutlined style={{ fontSize: 26, color: '#fff' }} />
          </div>
          <h1 className="text-2xl font-black text-white font-display">Set a new password</h1>
          <p className="text-sm text-white/40 mt-1">Enter your new password below.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className={labelCls}>New Password</label>
            <div className="relative">
              <LockOutlined style={{ fontSize: 16, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter new password"
                className={`${inputCls} pl-10 pr-11`}
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Minimum 8 characters' },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors duration-200"
              >
                {showPassword ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}
              </button>
            </div>
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Resetting…' : 'Reset Password'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/auth/user/login" className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors duration-200">
            <ArrowBackOutlined style={{ fontSize: 14 }} /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
