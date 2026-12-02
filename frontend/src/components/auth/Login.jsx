import React, { useEffect, useState } from 'react';
import baseURL from '../../shared/baseURL';
import AuthContext from '../../context/AuthProvider';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { CircularProgress } from '@mui/material';
import { Visibility, VisibilityOff, EmailOutlined, LockOutlined, AdminPanelSettingsOutlined } from '@mui/icons-material';

const inputCls = 'w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/25 focus:outline-none focus:border-emerald-500/50 focus:bg-white/8 transition-colors duration-200';
const labelCls = 'block mb-1.5 text-xs font-semibold text-white/50 uppercase tracking-wider';

const Login = () => {
  const { setAuth, persist, setPersist } = useContext(AuthContext);
  const url = `${baseURL}login`;
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({ mode: 'all' });

  const login = async (data) => {
    setIsLoading(true);
    try {
      const response = await axios.post(url, data, {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true,
      });
      if (response.status !== 200) throw new Error('Network response was not ok');
      setTimeout(() => {
        if (response.data?.user?.type === 'Admin') {
          setAuth(response.data);
          navigate('/admin');
          toast.success('Login successful. Redirecting...');
        } else {
          navigate('/unauthorized');
        }
        setIsLoading(false);
      }, 1500);
    } catch (error) {
      setIsLoading(false);
      const status = error?.response?.status;
      if (status === 400 || status === 401) toast.error('Invalid email or password');
      else if (status === 429) toast.error(error?.response?.data?.message || 'Too many attempts — account temporarily locked');
      else toast.error('Something went wrong, try again later');
    }
  };

  const togglePersist = () => setPersist(prev => !prev);
  useEffect(() => { localStorage.setItem('persist', persist); }, [persist]);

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
          <p className="text-[10px] text-white/30 font-mono">Admin Portal</p>
        </div>
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-md glass-card rounded-3xl border border-white/10 p-8 shadow-[0_0_60px_rgba(0,0,0,0.5)]">
        <div className="text-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-qfs-cyan flex items-center justify-center mx-auto mb-4">
            <AdminPanelSettingsOutlined style={{ fontSize: 26, color: '#fff' }} />
          </div>
          <h1 className="text-2xl font-black text-white font-display">Admin Sign In</h1>
          <p className="text-xs text-white/40 mt-1">Restricted access — authorized personnel only</p>
        </div>

        <form onSubmit={handleSubmit(login)} className="space-y-5">
          <div>
            <label className={labelCls}>Email Address</label>
            <div className="relative">
              <EmailOutlined style={{ fontSize: 16, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                placeholder="admin@qfsassetsbackupledger.com"
                className={`${inputCls} pl-10`}
                {...register('email', { required: 'Email is required' })}
              />
            </div>
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className={labelCls}>Password</label>
            <div className="relative">
              <LockOutlined style={{ fontSize: 16, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                placeholder="Enter your password"
                className={`${inputCls} pl-10 pr-11`}
                type={showPassword ? 'text' : 'password'}
                {...register('password', { required: 'Password is required' })}
              />
              <button type="button" onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors duration-200">
                {showPassword ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}
              </button>
            </div>
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" onChange={togglePersist} checked={persist}
                className="w-4 h-4 rounded border-white/20 bg-white/5 text-emerald-500 focus:ring-emerald-500/30" />
              <span className="text-xs text-white/50">Remember me</span>
            </label>
            <Link to="/forgotpassword" className="text-xs text-emerald-400 hover:text-white transition-colors duration-200">
              Forgot password?
            </Link>
          </div>

          <button type="submit" disabled={isLoading}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            {isLoading ? <><CircularProgress size={18} style={{ color: '#fff' }} /> Authenticating…</> : 'Sign In'}
          </button>
        </form>
      </div>

      <p className="relative z-10 mt-6 text-xs text-white/20 text-center">
        © {new Date().getFullYear()} QFS Assets Backup Ledger. All rights reserved.
      </p>
    </div>
  );
};

export default Login;
