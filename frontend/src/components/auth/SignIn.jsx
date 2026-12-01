import React, { useEffect, useState, useRef, useContext } from 'react';
import baseURL from '../../shared/baseURL';
import AuthContext from '../../context/AuthProvider';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  Visibility, VisibilityOff, LockOutlined, EmailOutlined,
  ShieldOutlined, VerifiedUserOutlined, FingerprintOutlined, HttpsOutlined,
  CloseOutlined, ArrowBackOutlined, SwitchAccountOutlined,
} from '@mui/icons-material';
import { CircularProgress, Modal } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../common/LanguageSwitcher';
import useRefreshToken from '../../hooks/useRefreshtoken';

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true;

/* ── Particle canvas ── */
function ParticleBg() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener('resize', resize);
    const pts = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.2 + 0.4,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(16,185,129,${0.06 * (1 - d / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(pts[i].x, pts[i].y, pts[i].r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(16,185,129,0.25)';
        ctx.fill();
        pts[i].x += pts[i].vx; pts[i].y += pts[i].vy;
        if (pts[i].x < 0 || pts[i].x > canvas.width) pts[i].vx *= -1;
        if (pts[i].y < 0 || pts[i].y > canvas.height) pts[i].vy *= -1;
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}

const SEC_TAGS = [
  { icon: <ShieldOutlined style={{ fontSize: 12 }} />, label: 'Post-Quantum' },
  { icon: <VerifiedUserOutlined style={{ fontSize: 12 }} />, label: '$100M Covered' },
  { icon: <FingerprintOutlined style={{ fontSize: 12 }} />, label: 'Zero-Knowledge' },
  { icon: <HttpsOutlined style={{ fontSize: 12 }} />, label: 'TLS 1.3' },
];

const inputCls = "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/25 focus:outline-none focus:border-emerald-500/50 focus:bg-white/8 transition-colors duration-200";
const labelCls = "block mb-1.5 text-xs font-semibold text-white/50 uppercase tracking-wider";

/* ── PWA: Avatar quick-login ── */
function AvatarCard({ user, onQuickLogin, onSwitchAccount, loading }) {
  const initials = user.firstname?.slice(0, 1).toUpperCase() || '?';
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-5 py-2">
      <p className="text-xs text-white/40">Welcome back</p>
      <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-emerald-500/40 bg-gradient-to-br from-emerald-700 to-qfs-cyan flex items-center justify-center">
        {user.profile
          ? <img src={user.profile} alt="avatar" className="w-full h-full object-cover" />
          : <span className="text-3xl font-black text-white">{initials}</span>
        }
        <div className="absolute bottom-1 right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-qfs-bg" />
      </div>
      <div className="text-center">
        <h2 className="text-xl font-black text-white">{user.firstname} {user.lastname}</h2>
        <p className="text-xs text-white/35 mt-0.5">{user.email}</p>
      </div>
      <button onClick={onQuickLogin} disabled={loading}
        className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200 disabled:opacity-50 flex items-center justify-center gap-2">
        {loading ? <><CircularProgress size={18} style={{ color: '#fff' }} /> Signing in…</> : 'Sign In'}
      </button>
      <button onClick={onSwitchAccount} className="flex items-center gap-2 text-xs text-white/35 hover:text-white/60 transition-colors duration-200">
        <SwitchAccountOutlined style={{ fontSize: 14 }} /> Use a different account
      </button>
    </motion.div>
  );
}

/* ── PWA: Password fallback when token expired ── */
function PasswordFallback({ user, onSubmit, loading, onSwitchAccount }) {
  const [showPw, setShowPw] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ mode: 'all' });
  const initials = user.firstname?.slice(0, 1).toUpperCase() || '?';
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
        <div className="w-10 h-10 rounded-xl overflow-hidden border border-emerald-500/30 bg-gradient-to-br from-emerald-700 to-qfs-cyan flex items-center justify-center flex-shrink-0">
          {user.profile ? <img src={user.profile} alt="" className="w-full h-full object-cover" /> : <span className="text-sm font-black text-white">{initials}</span>}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-white truncate">{user.firstname} {user.lastname}</p>
          <p className="text-xs text-white/35 truncate">{user.email}</p>
        </div>
        <button onClick={onSwitchAccount} className="text-[10px] text-white/30 hover:text-white/60 transition-colors duration-200 flex-shrink-0">Switch</button>
      </div>
      <div className="p-3 rounded-xl bg-amber-500/8 border border-amber-500/20">
        <p className="text-xs text-amber-300/80">Your session expired. Enter your password to continue.</p>
      </div>
      <form onSubmit={handleSubmit(d => onSubmit({ email: user.email, password: d.password }))} className="space-y-4">
        <div>
          <label className={labelCls}>Password</label>
          <div className="relative">
            <LockOutlined style={{ fontSize: 16, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input type={showPw ? 'text' : 'password'} {...register('password', { required: 'Password is required' })}
              className={`${inputCls} pl-10 pr-11`} placeholder="Enter your password" />
            <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors duration-200">
              {showPw ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}
            </button>
          </div>
          {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
        </div>
        <div className="flex justify-end">
          <Link to="/forgotpassword" className="text-xs text-emerald-400 hover:text-white transition-colors duration-200">Forgot password?</Link>
        </div>
        <button type="submit" disabled={loading}
          className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200 disabled:opacity-50 flex items-center justify-center gap-2">
          {loading ? <><CircularProgress size={18} style={{ color: '#fff' }} /> Authenticating…</> : 'Sign In'}
        </button>
      </form>
    </motion.div>
  );
}

/* ── Force change password modal ── */
function ForceChangePasswordModal({ accessToken, userId, onDone }) {
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ mode: 'all' });

  const onSubmit = async ({ password }) => {
    setLoading(true);
    try {
      const form = new FormData();
      form.append('password', password);
      await axios.put(`${baseURL}user/changepswd/${userId}`, form, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      toast.success('Password updated successfully!');
      setTimeout(onDone, 1000);
    } catch {
      toast.error('Failed to update password. Try again.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-sm glass-card rounded-3xl border border-white/12 p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-4">
            <LockOutlined style={{ fontSize: 26, color: '#fff' }} />
          </div>
          <h2 className="text-xl font-black text-white">Set a new password</h2>
          <p className="text-sm text-white/40 mt-1">You signed in with a temporary code. Set a permanent password to continue.</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className={labelCls}>New Password</label>
            <div className="relative">
              <LockOutlined style={{ fontSize: 16, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPw ? 'text' : 'password'}
                {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Minimum 6 characters' } })}
                className={`${inputCls} pl-10 pr-11`}
                placeholder="Enter new password"
              />
              <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors duration-200">
                {showPw ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}
              </button>
            </div>
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200 disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <><CircularProgress size={18} style={{ color: '#fff' }} /> Saving…</> : 'Save & Continue'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

/* ── Standard full form ── */
function FullForm({ onSubmit, loading, onClose, isStandalonePage, navigate, showBackToAvatar, onBackToAvatar }) {
  const [showPw, setShowPw] = useState(false);
  const { persist, setPersist } = useContext(AuthContext);
  const { register, handleSubmit, formState: { errors } } = useForm({ mode: 'all' });
  const togglePersist = () => setPersist(p => !p);
  useEffect(() => { localStorage.setItem('persist', persist); }, [persist]);

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-5">
      {showBackToAvatar && (
        <button onClick={onBackToAvatar} className="flex items-center gap-1.5 text-xs text-white/35 hover:text-white/60 transition-colors duration-200 mb-1">
          <SwitchAccountOutlined style={{ fontSize: 14 }} /> Back to saved account
        </button>
      )}

      <div className="text-center pb-2">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1 }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-600 to-qfs-cyan flex items-center justify-center mx-auto mb-5">
          <LockOutlined style={{ fontSize: 28, color: '#fff' }} />
        </motion.div>
        <h1 className="text-2xl font-black text-white mb-1 font-display">Welcome back</h1>
        <p className="text-sm text-white/40">Sign in to your QFS vault</p>
      </div>

      {!isStandalonePage && (
        <button type="button" onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 flex items-center justify-center text-white/50 hover:text-white transition-colors duration-200">
          <CloseOutlined fontSize="small" />
        </button>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className={labelCls}>Email Address</label>
          <div className="relative">
            <EmailOutlined style={{ fontSize: 16, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input type="email" {...register('email', { required: 'Email is required', pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email' } })}
              className={`${inputCls} pl-10`} placeholder="you@example.com" />
          </div>
          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className={labelCls}>Password</label>
          <div className="relative">
            <LockOutlined style={{ fontSize: 16, color: 'rgba(255,255,255,0.25)' }} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input type={showPw ? 'text' : 'password'} {...register('password', { required: 'Password is required' })}
              className={`${inputCls} pl-10 pr-11`} placeholder="Enter your password" />
            <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors duration-200">
              {showPw ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}
            </button>
          </div>
          {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" onChange={togglePersist} checked={persist}
              className="w-4 h-4 rounded border-white/20 bg-white/5 text-emerald-500 focus:ring-emerald-500/30 focus:ring-1" />
            <span className="text-xs text-white/50">Remember me</span>
          </label>
          <Link to="/forgotpassword" className="text-xs text-emerald-400 hover:text-white transition-colors duration-200">
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={loading}
          className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200 disabled:opacity-50 flex items-center justify-center gap-2">
          {loading ? <><CircularProgress size={18} style={{ color: '#fff' }} /> Authenticating…</> : 'Sign In'}
        </button>
      </form>

      <p className="text-center text-sm text-white/40">
        No account?{' '}
        <button onClick={() => isStandalonePage ? navigate('/register') : onClose?.()}
          className="text-emerald-400 hover:text-white font-semibold transition-colors duration-200">
          Create Free Account
        </button>
      </p>

      <div className="flex flex-wrap justify-center gap-2 mt-2">
        {SEC_TAGS.map((t, i) => (
          <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-[10px] font-bold tracking-wide">
            {t.icon}{t.label}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

/* ── Main ── */
const SignIn = ({ open, handleCloseLogin }) => {
  const { auth, setAuth, lastUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const refresh = useRefreshToken();
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState('init');
  const [forcePwChange, setForcePwChange] = useState(null);

  const standalone = isStandalone();
  const isStandalonePage = location.pathname === '/auth/user/login';

  useEffect(() => {
    if (standalone && lastUser) setMode('avatar');
    else setMode('full');
  }, [standalone, lastUser]);

  const redirectAfterLogin = (userData) => {
    if (userData?.user?.type === 'Client') navigate('/user', { replace: true });
    else navigate('/unauthorized', { replace: true });
  };

  const handleQuickLogin = async () => {
    setIsLoading(true);
    try {
      const newToken = await refresh();
      if (newToken) {
        toast.success('Welcome back!');
        setTimeout(() => { setIsLoading(false); navigate('/user', { replace: true }); }, 800);
      } else {
        setMode('expired');
        setIsLoading(false);
      }
    } catch {
      setMode('expired');
      setIsLoading(false);
    }
  };

  const handleCredentialLogin = async (data) => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${baseURL}login`, data, {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true,
      });
      setAuth(response.data);
      const userId = response.data?.user?._id;
      const coinIds = 'bitcoin,ethereum,ripple,binancecoin,solana,cardano,dogecoin,tron,litecoin';
      if (userId) {
        axios.get(`${baseURL}crypto/live-balance/${userId}`, { headers: { Authorization: `Bearer ${response.data.accessToken}` } }).catch(() => {});
        axios.get(`${baseURL}crypto/prices?coins=${coinIds}`, { headers: { Authorization: `Bearer ${response.data.accessToken}` } }).catch(() => {});
      }
      toast.success('Login successful. Redirecting...');
      if (response.data?.mustChangePassword) {
        setIsLoading(false);
        setForcePwChange({ accessToken: response.data.accessToken, userId });
        return;
      }
      setTimeout(() => { setIsLoading(false); redirectAfterLogin(response.data); }, 1500);
    } catch (error) {
      setIsLoading(false);
      const status = error?.response?.status;
      if (status === 400 || status === 401) toast.error('Invalid email or password');
      else if (status === 403) toast.error('Account inactive — contact support');
      else if (status === 429) toast.error(error?.response?.data?.message || 'Too many attempts — account temporarily locked');
      else toast.error('Something went wrong, try again later');
    }
  };

  const formContent = (
    <AnimatePresence mode="wait">
      {mode === 'avatar' && lastUser && (
        <motion.div key="avatar">
          <div className="text-center mb-4">
            <h1 className="text-2xl font-black text-white font-display">Welcome back</h1>
          </div>
          <AvatarCard user={lastUser} onQuickLogin={handleQuickLogin}
            onSwitchAccount={() => setMode('full')} loading={isLoading} />
        </motion.div>
      )}
      {mode === 'expired' && lastUser && (
        <motion.div key="expired">
          <PasswordFallback user={lastUser} onSubmit={handleCredentialLogin}
            loading={isLoading} onSwitchAccount={() => setMode('full')} />
        </motion.div>
      )}
      {mode === 'full' && (
        <motion.div key="full">
          <FullForm
            onSubmit={handleCredentialLogin}
            loading={isLoading}
            onClose={() => handleCloseLogin?.({ type: 'openLogin' })}
            isStandalonePage={isStandalonePage}
            navigate={navigate}
            showBackToAvatar={standalone && !!lastUser}
            onBackToAvatar={() => setMode('avatar')}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (isStandalonePage) {
    return (
      <div className="relative min-h-screen bg-qfs-bg flex flex-col overflow-hidden">
        <ToastContainer theme="dark" />
        {forcePwChange && (
          <ForceChangePasswordModal
            accessToken={forcePwChange.accessToken}
            userId={forcePwChange.userId}
            onDone={() => { setForcePwChange(null); redirectAfterLogin(auth); }}
          />
        )}
        <ParticleBg />
        <div className="absolute inset-0 quantum-grid opacity-30 pointer-events-none" />
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-emerald-500/8 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] bg-qfs-cyan/8 rounded-full blur-[110px] pointer-events-none" />

        {!standalone && (
          <div className="relative z-10 flex items-center justify-between px-6 py-4 md:px-12">
            <button onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors duration-200">
              <ArrowBackOutlined fontSize="small" /> Back to Home
            </button>
            <LanguageSwitcher />
          </div>
        )}
        {standalone && (
          <div className="relative z-10 flex justify-end px-6 py-4">
            <LanguageSwitcher />
          </div>
        )}

        <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-md">
            <div className="glass-card rounded-3xl border border-white/10 p-8 shadow-[0_0_60px_rgba(0,0,0,0.5)]">
              {formContent}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Modal open={open} onClose={() => handleCloseLogin?.({ type: 'openLogin' })}>
      <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4">
        <ToastContainer theme="dark" />
        {forcePwChange && (
          <ForceChangePasswordModal
            accessToken={forcePwChange.accessToken}
            userId={forcePwChange.userId}
            onDone={() => { setForcePwChange(null); redirectAfterLogin(auth); }}
          />
        )}
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 22 }} className="relative w-full max-w-md">
          <div className="glass-card rounded-3xl border border-white/12 p-8 shadow-[0_0_80px_rgba(0,0,0,0.6)]">
            {formContent}
          </div>
        </motion.div>
      </div>
    </Modal>
  );
};

export default SignIn;
