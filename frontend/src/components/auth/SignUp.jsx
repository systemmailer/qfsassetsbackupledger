import React, { useState, useRef, useEffect } from 'react';
import usePost from '../../hooks/usePost';
import baseURL from '../../shared/baseURL';
import Modal from '@mui/material/Modal';
import { useForm } from 'react-hook-form';
import { ToastContainer, toast } from 'react-toastify';
import { useQueryClient, useMutation } from 'react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from '../../context/AuthProvider';
import { CircularProgress } from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  PersonOutlined,
  EmailOutlined,
  PhoneOutlined,
  PublicOutlined,
  HomeOutlined,
  LockOutlined,
  CardGiftcardOutlined,
  ShieldOutlined,
  VerifiedUserOutlined,
  FingerprintOutlined,
  HttpsOutlined,
  GppGoodOutlined,
  CloseOutlined,
  ArrowBackOutlined,
  AccountCircleOutlined,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../common/LanguageSwitcher';
import axios from '../../api/axios';
import countries from '../utils/countries';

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
    const pts = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.2 + 0.4,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 110) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(16,185,129,${0.06 * (1 - d / 110)})`;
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

/* ── Security tags ── */
const SEC_TAGS = [
  { icon: <ShieldOutlined style={{ fontSize: 11 }} />, label: 'Post-Quantum' },
  { icon: <VerifiedUserOutlined style={{ fontSize: 11 }} />, label: '$100M Covered' },
  { icon: <FingerprintOutlined style={{ fontSize: 11 }} />, label: 'Zero-Knowledge' },
  { icon: <HttpsOutlined style={{ fontSize: 11 }} />, label: 'TLS 1.3' },
  { icon: <GppGoodOutlined style={{ fontSize: 11 }} />, label: 'SOC 2 Certified' },
];

function SecurityTags() {
  return (
    <div className="flex flex-wrap justify-center gap-2 mt-5">
      {SEC_TAGS.map((t, i) => (
        <span key={i} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-[10px] font-bold tracking-wide">
          {t.icon}{t.label}
        </span>
      ))}
    </div>
  );
}

/* ── Shared styles ── */
const inputCls = "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/25 focus:outline-none focus:border-emerald-500/50 focus:bg-white/8 transition-colors duration-200";
const labelCls = "block mb-1.5 text-xs font-semibold text-white/50 uppercase tracking-wider";

function FieldIcon({ icon }) {
  return (
    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-white/25">
      {icon}
    </span>
  );
}

/* ── Step indicator ── */
function StepDots({ current, total }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      {Array.from({ length: total }).map((_, i) => (
        <motion.div
          key={i}
          animate={{ width: i === current ? 24 : 8, backgroundColor: i <= current ? '#10b981' : 'rgba(255,255,255,0.15)' }}
          transition={{ duration: 0.3 }}
          className="h-1.5 rounded-full"
        />
      ))}
    </div>
  );
}

/* ── Main component ── */
const SignUp = ({ open, handleClose }) => {
  const { t } = useTranslation();
  const post = usePost();
  const navigate = useNavigate();
  const { referralCode: referralCodeParam } = useParams();
  const { setAuth, setPersist } = useContext(AuthContext);
  const url = `${baseURL}auth/register`;
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const isStandalonePage = window.location.pathname.startsWith('/register');
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(0); // 0 = personal, 1 = account

  const { register, handleSubmit, formState: { errors }, trigger, getValues } = useForm();

const autoLogin = async (email, password) => {
    try {
      const res = await axios.post(`${baseURL}login`, { email, password }, {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true,
      });
      setAuth(res.data);
      localStorage.setItem('persist', 'true');
      setPersist(true);
      navigate('/user');
    } catch {
      // fallback to login page if auto-login fails
      navigate('/auth/user/login');
    }
  };

  const createAccount = async (data) => {
    const formData = new FormData();
    for (const key in data) { if (data[key]) formData.append(key, data[key]); }
    if (referralCodeParam && !formData.get('referralCode')) {
      formData.append('referralCode', referralCodeParam);
    }
    const response = await post(url, formData);
    return response;
  };

  const { mutate } = useMutation(createAccount, {
    onSuccess: (_, data) => {
      queryClient.invalidateQueries('client');
      setIsLoading(false);
      toast.success('Account created! Logging you in…');
      autoLogin(data.email, data.password);
    },
    onError: (err) => {
      setIsLoading(false);
      if (err?.response?.status === 409) toast.error('An account with this email already exists');
      else toast.error(err?.response?.data?.error || err?.message || 'Something went wrong, try again later');
    },
  });

  const handleCreateAccount = (data) => {
    setIsLoading(true);
    mutate(data);
  };

  const nextStep = async () => {
    const fields = step === 0
      ? ['firstname', 'lastname', 'username', 'email']
      : [];
    const valid = await trigger(fields);
    if (valid) setStep(1);
  };

/* ── Form content ── */
  const formContent = (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="text-center mb-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-qfs-cyan flex items-center justify-center mx-auto mb-4"
        >
          <AccountCircleOutlined style={{ fontSize: 26, color: '#fff' }} />
        </motion.div>
        <h1 className="text-2xl font-black text-white mb-1 font-display">Create your account</h1>
        <p className="text-xs text-white/40">Free to start · Takes under 5 minutes</p>
      </div>

      {/* Close button (modal only) */}
      {!isStandalonePage && (
        <button
          type="button"
          onClick={() => handleClose({ type: 'register' })}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 flex items-center justify-center text-white/50 hover:text-white transition-all duration-200"
        >
          <CloseOutlined fontSize="small" />
        </button>
      )}

      {/* Step dots */}
      <StepDots current={step} total={2} />

      <form onSubmit={handleSubmit(handleCreateAccount)}>
        <AnimatePresence mode="wait">
          {step === 0 ? (
            /* ── Step 1: Personal info ── */
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>First Name</label>
                  <div className="relative">
                    <FieldIcon icon={<PersonOutlined style={{ fontSize: 15 }} />} />
                    <input
                      type="text"
                      {...register('firstname', { required: 'Required' })}
                      className={`${inputCls} pl-9`}
                      placeholder="John"
                    />
                  </div>
                  {errors.firstname && <p className="text-red-400 text-xs mt-1">{errors.firstname.message}</p>}
                </div>
                <div>
                  <label className={labelCls}>Last Name</label>
                  <div className="relative">
                    <FieldIcon icon={<PersonOutlined style={{ fontSize: 15 }} />} />
                    <input
                      type="text"
                      {...register('lastname', { required: 'Required' })}
                      className={`${inputCls} pl-9`}
                      placeholder="Doe"
                    />
                  </div>
                  {errors.lastname && <p className="text-red-400 text-xs mt-1">{errors.lastname.message}</p>}
                </div>
              </div>

              <div>
                <label className={labelCls}>Username</label>
                <div className="relative">
                  <FieldIcon icon={<AccountCircleOutlined style={{ fontSize: 15 }} />} />
                  <input
                    type="text"
                    {...register('username', { required: 'Username is required' })}
                    className={`${inputCls} pl-9`}
                    placeholder="Choose a username"
                  />
                </div>
                {errors.username && <p className="text-red-400 text-xs mt-1">{errors.username.message}</p>}
              </div>

              <div>
                <label className={labelCls}>Email Address</label>
                <div className="relative">
                  <FieldIcon icon={<EmailOutlined style={{ fontSize: 15 }} />} />
                  <input
                    type="email"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email' },
                    })}
                    className={`${inputCls} pl-9`}
                    placeholder="you@example.com"
                  />
                </div>
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className={labelCls}>Phone Number</label>
                <div className="relative">
                  <FieldIcon icon={<PhoneOutlined style={{ fontSize: 15 }} />} />
                  <input
                    type="text"
                    {...register('phone', { required: 'Phone is required' })}
                    className={`${inputCls} pl-9`}
                    placeholder="+1 234 567 8900"
                  />
                </div>
                {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone.message}</p>}
              </div>

              <button
                type="button"
                onClick={nextStep}
                className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200 mt-2"
              >
                Continue →
              </button>
            </motion.div>
          ) : (
            /* ── Step 2: Account details ── */
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <div>
                <label className={labelCls}>Country</label>
                <div className="relative">
                  <FieldIcon icon={<PublicOutlined style={{ fontSize: 15 }} />} />
                  <select
                    defaultValue="default"
                    {...register('country', { required: 'Country is required' })}
                    className={`${inputCls} pl-9 appearance-none`}
                  >
                    <option value="default" disabled className="bg-gray-900">-- Select Country --</option>
                    {countries.map((c, i) => (
                      <option key={i} value={c.name} className="bg-gray-900">{c.name}</option>
                    ))}
                  </select>
                </div>
                {errors.country && <p className="text-red-400 text-xs mt-1">{errors.country.message}</p>}
              </div>

              <div>
                <label className={labelCls}>Residential Address</label>
                <div className="relative">
                  <FieldIcon icon={<HomeOutlined style={{ fontSize: 15 }} />} />
                  <input
                    type="text"
                    {...register('address', { required: 'Address is required' })}
                    className={`${inputCls} pl-9`}
                    placeholder="123 Main St, City"
                  />
                </div>
                {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address.message}</p>}
              </div>

              {/* Referral banner — shown only when coming via referral link */}
              {referralCodeParam && (
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#00f5ff]/8 border border-[#00f5ff]/20">
                  <CardGiftcardOutlined style={{ fontSize: 16, color: '#00f5ff', flexShrink: 0 }} />
                  <div>
                    <p className="text-xs font-bold text-[#00f5ff]">Referral Applied</p>
                    <p className="text-[10px] text-white/40">Code <span className="font-mono text-white/60">{referralCodeParam}</span> will be applied to your account</p>
                  </div>
                </div>
              )}

              <div>
                <label className={labelCls}>Password</label>
                <div className="relative">
                  <FieldIcon icon={<LockOutlined style={{ fontSize: 15 }} />} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 8, message: 'Minimum 8 characters' },
                    })}
                    className={`${inputCls} pl-9 pr-11`}
                    placeholder="Min. 8 characters"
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

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="flex-1 py-3.5 rounded-xl font-bold text-sm text-white/60 border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-200"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-[2] py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <><CircularProgress size={16} style={{ color: '#fff' }} /> Creating…</>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Sign in link */}
      <p className="text-center text-sm text-white/40 mt-5">
        Already have an account?{' '}
        <button
          onClick={() => {
            if (!isStandalonePage) {
              handleClose({ type: 'register' });
              handleClose({ type: 'openLogin' });
            } else {
              navigate('/auth/user/login');
            }
          }}
          className="text-emerald-400 hover:text-white font-semibold transition-colors duration-200"
        >
          Sign In
        </button>
      </p>

      {/* Security tags */}
      <SecurityTags />
    </motion.div>
  );

  /* ── Standalone page ── */
  if (isStandalonePage) {
    return (
      <div className="relative min-h-screen bg-qfs-bg flex flex-col overflow-hidden">
        <ToastContainer theme="dark" />

        <ParticleBg />
        <div className="absolute inset-0 quantum-grid opacity-40 pointer-events-none" />
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-emerald-500/8 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-qfs-cyan/8 rounded-full blur-[110px] pointer-events-none" />

        {/* Top bar */}
        <div className="relative z-10 flex items-center justify-between px-6 py-4 md:px-12">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors duration-200"
          >
            <ArrowBackOutlined fontSize="small" />
            Back to Home
          </button>
          <LanguageSwitcher />
        </div>

        {/* Card */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-6">
          <div className="w-full max-w-lg">
            <div className="glass-card rounded-3xl border border-white/10 p-8 shadow-[0_0_60px_rgba(0,0,0,0.5)]">
              {formContent}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Modal ── */
  return (
    <Modal open={open} onClose={() => handleClose({ type: 'register' })}>
      <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4">
        <ToastContainer theme="dark" />

        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-qfs-purple/15 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-qfs-cyan/10 rounded-full blur-[90px]" />
        </div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 22 }}
          className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto"
        >
          <div className="glass-card rounded-3xl border border-white/12 p-8 shadow-[0_0_80px_rgba(0,0,0,0.6)]">
            {formContent}
          </div>
        </motion.div>
      </div>
    </Modal>
  );
};

export default SignUp;
